import nodemailer from 'nodemailer'
import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Mysql from 'mysql2'
import dotenv from 'dotenv'
import fs from "fs/promises";
import path from "path";
import axios from "axios";
import mammoth from "mammoth";
import { createRequire } from "module";
dotenv.config();
const require = createRequire(import.meta.url);
import { PDFParse } from "pdf-parse";
const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || "http://127.0.0.1:8000";

const db = Mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
})

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.SENDER_EMAIL,
        pass: process.env.SENDER_PASSWORD
    }
})

export const sendotp = async (req, res) => {
    const { email } = req.body;
    db.query("SELECT * FROM signupuser WHERE email = ?", [email], async (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database error" });
        }
        if (result.length > 0) {
            return res.status(409).json({ message: "Email already registered. Please sign in instead." });
        }


        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        try {
            await transporter.sendMail({
                from: process.env.SENDER_EMAIL,
                to: email,
                subject: "Your OTP",
                text: `Otp is :${otp}`
            })
            db.query("INSERT INTO sendotp(email,otp) VALUES(?,?)", [email, otp], (err, result) => {
                if (err) {
                    return res.status(500).json({ message: "Database Error" });
                }
                res.status(200).json({ message: "OTP sent successfully" });
            });
        } catch (e) {
            return res.status(500).json({ message: "Failed to Send otp" });
        }
    });

}

export const verifyotp = async (req, res) => {
    const { email, otp } = req.body;
    db.query("SELECT * FROM sendotp WHERE email=? AND otp=? ORDER BY created_at DESC LIMIT 1", [email, otp], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database Error" });
        }
        if (result.length == 0) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        const otpTime = new Date(result[0].created_at);
        const now = new Date();
        const diff = (now - otpTime) / (1000 * 60);
        if (diff > 5) {
            db.query("DELETE FROM sendotp WHERE email=?", [email], (errexp) => {
                if (errexp) {
                    return res.status(500).json({ message: "Database Error in deleting expired otp" });
                }
                return res.status(400).json({ message: "OTP Expired" })
            })
        }

        db.query("DELETE FROM sendotp WHERE email=?", [email], (errdel) => {
            if (errdel) {
                return res.status(500).json({ message: "Error in deleting otp" });
            }
            return res.status(200).json({ message: "Otp Verified Succesfully" });
        })

    })
}

export const signup = async (req, res) => {
    const { email, fullName, password } = req.body;
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);
    db.query("SELECT 1 FROM signupuser WHERE email=?", [email], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database Error" });
        }
        if (result.length > 0) {
            return res.status(401).json({ message: "This email is already registered. Login instead" });
        }
        db.query("INSERT INTO signupuser(email,name,password) VALUES(?,?,?)", [email, fullName, hashedPassword], (errr, results) => {
            if (errr) {
                res.status(500).json({ message: "Database Error" });
            }
            return res.status(200).json({ message: "Signup Successfully" });
        })
    })
}

export const login = async (req, res) => {
    const { email, password } = req.body;
    db.query("SELECT * FROM signupuser WHERE email=?", [email], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database Error" });
        }
        if (result.length == 0) {
            return res.status(400).json({ message: "User not found" });
        }
        const user = result[0];
        try {
            const match = bcryptjs.compareSync(password, user.password);
            if (match) {
                const token = jwt.sign({ userId: user.id }, process.env.JWT_TOKEN);
                res.cookie('token', token, {
                    httpOnly: false,
                    sameSite: 'Lax',
                    secure: false
                }).json({ message: "Login Successful" });
            } else {
                return res.status(401).json({ message: "Invalid Credentials" });
            }
        } catch (e) {
            return res.status(500).json({ message: "Internal Server Error" });
        }
    }
    )
}

const extractTextFromUploadedFile = async (filePath, originalName) => {
    const ext = path.extname(originalName || filePath).toLowerCase();
    if (ext === '.docx') {
        const { value } = await mammoth.extractRawText({ path: filePath });
        return (value || "").trim()
    }
    if (ext === ".pdf") {
        if (ext === ".pdf") {
            const buffer = await fs.readFile(filePath);
            const parser = new PDFParse({ data: buffer });
            try {
                const parsed = await parser.getText();
                return (parsed?.text || "").trim();
            } finally {
                await parser.destroy();
            }
        }
    }
    const rawText = await fs.readFile(filePath, "utf-8");
    return rawText.trim()
}

function mapRiskLevelToScore(riskLevel, flagsCount) {
    if (riskLevel === "High") {
        // Starts around 7.5 and scales gradually up to 9.8 as flags increase
        const extra = Math.min(Math.max(flagsCount - 2, 0) * 0.45, 2.3);
        return Number((7.5 + extra).toFixed(1));
    }
    if (riskLevel === "Medium") {
        const extra = Math.min(Math.max(flagsCount - 1, 0) * 0.7, 2.4);
        return Number((4.5 + extra).toFixed(1));
    }
    return flagsCount > 0 ? 2.5 : 1.0;
}

export const fileToAnalyze = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No contract file uploaded or invalid format." });
        }

        const userId = req.user_id
        const originalName = req.file.originalname;
        const savedPath = req.file.path;
        const fileSize = req.file.size;

        const extractedText = await extractTextFromUploadedFile(savedPath, originalName);
        if (!extractedText) {
            return res.status(400).json({ message: "couldnt extract readable text from the uploaded file." });
        }

        const pythonwork = await axios.post(`${PYTHON_SERVICE_URL}/receive-contract`, { contract_text: extractedText, filename: originalName }, { timeout: 60000 });
        const audit = pythonwork.data || {};
        const riskLevel = audit.risk_score || "Low";
        const flaggedClauses = Array.isArray(audit.flagged_clauses) ? audit.flagged_clauses : [];
        const flagsCount = flaggedClauses.length;
        const clausesScanned = Number(audit.total_sentences_indexed || 0);
        const numericRiskScore = mapRiskLevelToScore(riskLevel, flagsCount);
        const executiveSummary = audit.executive_summary || {};


        const query = `
            INSERT INTO user_contracts (user_id, filename, filepath, filesize, risk_score, risk_level, flags_count, clauses_scanned, status, extracted_text, executive_summary, flagged_clauses ) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'reviewed', ? ,?, ?)
        `;

        db.query(query, [userId, originalName, savedPath, fileSize, numericRiskScore, riskLevel, flagsCount, clausesScanned, extractedText, JSON.stringify(executiveSummary), JSON.stringify(flaggedClauses)], (err, result) => {
            if (err) {
                return res.status(500).json({ message: "Failed to save contract record in database." });
            }

            return res.status(200).json({
                success: true, message: "Contract successfully uploaded, stored, and analyzed!",
                contractId: result.insertId, riskScore: numericRiskScore, riskLevel, flagsCount, clausesScanned,
            });
        });

    } catch (error) {
        console.error("File analyze controller error:", error);
        return res.status(500).json({ message: "Server error while processing the contract file." });
    }
}

function parseJsonColumn(value, fallback) {
    if (!value) return fallback;
    if (typeof value === "object") return value;
    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
}

export const getContractResult = async (req, res) => {
    try {
        const { contractId } = req.params;
        const userId = req.user_id;

        const query = `SELECT id, filename, filesize, risk_score, risk_level, flags_count, clauses_scanned, status, extracted_text, executive_summary, flagged_clauses, created_at
      FROM user_contracts
      WHERE id = ? AND user_id = ?
      LIMIT 1
    `;

        db.query(query, [contractId, userId], (err, rows) => {
            if (err) {
                return res.status(500).json({ success: false, message: "Database error fetching contract result." });
            }

            if (!rows || rows.length === 0) {
                return res.status(404).json({ success: false, message: "Contract not found." });
            }

            const row = rows[0];
            return res.status(200).json({
                success: true,
                contract: {
                    ...row,
                    executive_summary: parseJsonColumn(row.executive_summary, {}),
                    flagged_clauses: parseJsonColumn(row.flagged_clauses, []),
                },
            });
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error fetching contract result." });
    }
};

export const getAllContracts = async (req, res) => {
    const userId = req.user_id;
    const query = `SELECT * FROM user_contracts WHERE user_id=? ORDER BY updated_at DESC`;
    db.query(query, [userId], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database Error" });
        }
        return res.status(200).json({ data: result });
    })
}

export const deleteContract = async (req, res) => {
    const { id } = req.body;
    const userId = req.user_id;
    const query = `DELETE FROM user_contracts WHERE id=? AND user_id=?`
    db.query(query, [id, userId], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database Error" });
        }
        return res.status(200).json({ message: "Successfully deleted" });
    })
}

export const runChat = async (req, res) => {
    const { prompt, contractId } = req.body;
    const userId = req.user_id;
    try {
        db.query(`SELECT id,extracted_text,filename FROM user_contracts WHERE user_id=? and id=?`, [userId, contractId], async (err, contracts) => {
            if (err) {
                return res.status(500).json({ message: "Database Error" });
            }
            const pythonwork = await axios.post(`${PYTHON_SERVICE_URL}/chat-contract`, { contractId: contractId, prompt: prompt.trim(), contract_text: contracts[0].extracted_text, filename: contracts[0].filename }, { timeout: 60000 });
            const chatData = pythonwork.data || {};
            const answer = chatData.answer || "";
            const matchedClauses = chatData.matched_clauses || "";
            const pageNumbers = chatData.page_numbers ? String(chatData.page_numbers) : null;
            db.query(`INSERT INTO contract_chats(contract_id,prompt,answer,matched_clauses,page_numbers) VALUES(?,?,?,?,?)`, [contractId, prompt, answer, matchedClauses, pageNumbers], async (errr, result) => {
                if (errr) {
                    return res.status(500).json({ message: "Database Error" });
                }
                db.query(`SELECT * FROM contract_chats WHERE id=?`, [result.insertId], async (errrr, rows) => {
                    if (errrr) {
                        return res.status(500).json({ message: "Database Error" });
                    }
                    return res.status(200).json({ row: rows[0] });
                });
            });
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to run chat on contract" });
    }
}