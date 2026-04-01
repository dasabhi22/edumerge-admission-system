import express from 'express';
import db from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Allocate seat
router.post('/allocate', verifyToken, requireRole('admin', 'admission_officer'), async (req, res) => {
    const { applicant_id, program_id, quota_id } = req.body;

    const [existing] = await db.query('SELECT id FROM seat_allocations WHERE applicant_id = ?', [applicant_id]);
    if (existing.length) return res.status(400).json({ message: 'Applicant already allocated a seat' });

    const [quota] = await db.query('SELECT * FROM quotas WHERE id = ?', [quota_id]);
    if (!quota.length) return res.status(404).json({ message: 'Quota not found' });

    if (quota[0].filled_seats >= quota[0].total_seats)
        return res.status(400).json({ message: 'Quota is full. No seats available.' });

    // Lock seat
    await db.query(
        'INSERT INTO seat_allocations (applicant_id, program_id, quota_id) VALUES (?,?,?)',
        [applicant_id, program_id, quota_id]
    );

    await db.query(
        'UPDATE quotas SET filled_seats = filled_seats + 1 WHERE id = ?',
        [quota_id]
    );

    await db.query(
        "UPDATE applicants SET status = 'Allocated' WHERE id = ?",
        [applicant_id]
    );

    // Create admission record safely
    try {
        await db.query('INSERT INTO admissions (applicant_id) VALUES (?)', [applicant_id]);
        console.log('Admission record created for applicant:', applicant_id);
    } catch (err) {
        console.error('Failed to create admission record:', err.message);
    }

    res.json({ success: true, message: 'Seat allocated successfully' });
});

// Confirm admission (fee paid → generate admission number)
router.post('/confirm/:applicant_id', verifyToken, requireRole('admin', 'admission_officer'), async (req, res) => {
    const { applicant_id } = req.params;

    const [adm] = await db.query('SELECT * FROM admissions WHERE applicant_id = ?', [applicant_id]);
    if (!adm.length) return res.status(400).json({ message: 'No admission record found' });
    if (adm[0].admission_number) return res.status(400).json({ message: 'Already confirmed' });

    // Mark fee as paid first
    await db.query("UPDATE admissions SET fee_status = 'Paid' WHERE applicant_id = ?", [applicant_id]);

    // Generate admission number
    const [app] = await db.query(`
        SELECT a.*, p.code as pcode, p.course_type, q.quota_name
        FROM applicants a
        JOIN programs p ON a.program_id = p.id
        JOIN seat_allocations sa ON sa.applicant_id = a.id
        JOIN quotas q ON sa.quota_id = q.id
        WHERE a.id = ?`, [applicant_id]);

    if (!app.length) return res.status(400).json({ message: 'Allocation details not found' });

    const year = new Date().getFullYear();
    const [count] = await db.query('SELECT COUNT(*) as cnt FROM admissions WHERE admission_number IS NOT NULL');
    const seq = String(count[0].cnt + 1).padStart(4, '0');
    const admNum = `INST/${year}/${app[0].course_type}/${app[0].pcode}/${app[0].quota_name}/${seq}`;

    await db.query(
        "UPDATE admissions SET admission_number = ?, confirmed_at = NOW() WHERE applicant_id = ?",
        [admNum, applicant_id]
    );
    await db.query("UPDATE applicants SET status = 'Confirmed' WHERE id = ?", [applicant_id]);

    res.json({ success: true, admission_number: admNum });
});

// Update fee status
router.put('/fee/:applicant_id', verifyToken, requireRole('admin', 'admission_officer'), async (req, res) => {
    const { fee_status } = req.body;
    await db.query('UPDATE admissions SET fee_status = ? WHERE applicant_id = ?', [fee_status, req.params.applicant_id]);
    res.json({ success: true });
});

export default router;