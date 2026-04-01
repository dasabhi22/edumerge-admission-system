import express from 'express';
import db from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    const [rows] = await db.query(`
        SELECT a.*, p.name as program_name, p.code as program_code
        FROM applicants a LEFT JOIN programs p ON a.program_id = p.id
        ORDER BY a.created_at DESC`);
    res.json(rows);
});

router.get('/:id', verifyToken, async (req, res) => {
    const [rows] = await db.query('SELECT a.*, p.name as program_name, p.code as program_code FROM applicants a LEFT JOIN programs p ON a.program_id = p.id WHERE a.id = ?', [req.params.id]);
    const [docs] = await db.query('SELECT * FROM documents WHERE applicant_id = ?', [req.params.id]);
    const [admission] = await db.query('SELECT * FROM admissions WHERE applicant_id = ?', [req.params.id]);
    res.json({ ...rows[0], documents: docs, admission: admission[0] || null });
});

router.post('/', verifyToken, requireRole('admin', 'admission_officer'), async (req, res) => {
    const { first_name, last_name, email, phone, dob, gender, category, entry_type, quota_type, program_id, marks, qualifying_exam, allotment_number, address } = req.body;
    const [result] = await db.query(
        `INSERT INTO applicants (first_name, last_name, email, phone, dob, gender, category, entry_type, quota_type, program_id, marks, qualifying_exam, allotment_number, address) 
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [first_name, last_name, email, phone, dob, gender, category, entry_type, quota_type, program_id, marks, qualifying_exam, allotment_number, address]
    );

    const docs = ['10th Certificate', 'PUC / 12th Certificate', 'Qualifying Exam Scorecard', 'Category Certificate', 'Aadhar Card'];
    for (const doc of docs) {
        await db.query('INSERT INTO documents (applicant_id, doc_name) VALUES (?,?)', [result.insertId, doc]);
    }

    res.json({ id: result.insertId });
});

router.put('/:id/documents/:docId', verifyToken, requireRole('admin', 'admission_officer'), async (req, res) => {
    const { status } = req.body;
    await db.query('UPDATE documents SET status = ? WHERE id = ? AND applicant_id = ?', [status, req.params.docId, req.params.id]);
    res.json({ success: true });
});

export default router;
