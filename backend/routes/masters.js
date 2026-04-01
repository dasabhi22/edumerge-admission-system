import express from 'express';
import db from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Institutions
router.get('/institutions', verifyToken, async (req, res) => {
    const [rows] = await db.query('SELECT * FROM institutions');
    res.json(rows);
});
router.post('/institutions', verifyToken, requireRole('admin'), async (req, res) => {
    const { name, code } = req.body;
    const [result] = await db.query('INSERT INTO institutions (name, code) VALUES (?, ?)', [name, code]);
    res.json({ id: result.insertId, name, code });
});

// Campuses
router.get('/campuses', verifyToken, async (req, res) => {
    const [rows] = await db.query(`
        SELECT c.*, i.name as institution_name 
        FROM campuses c JOIN institutions i ON c.institution_id = i.id`);
    res.json(rows);
});
router.post('/campuses', verifyToken, requireRole('admin'), async (req, res) => {
    const { institution_id, name } = req.body;
    const [result] = await db.query('INSERT INTO campuses (institution_id, name) VALUES (?, ?)', [institution_id, name]);
    res.json({ id: result.insertId, institution_id, name });
});

// Departments
router.get('/departments', verifyToken, async (req, res) => {
    const [rows] = await db.query(`
        SELECT d.*, c.name as campus_name 
        FROM departments d JOIN campuses c ON d.campus_id = c.id`);
    res.json(rows);
});
router.post('/departments', verifyToken, requireRole('admin'), async (req, res) => {
    const { campus_id, name } = req.body;
    const [result] = await db.query('INSERT INTO departments (campus_id, name) VALUES (?, ?)', [campus_id, name]);
    res.json({ id: result.insertId, campus_id, name });
});

// Programs
router.get('/programs', verifyToken, async (req, res) => {
    const [rows] = await db.query(`
        SELECT p.*, d.name as department_name 
        FROM programs p JOIN departments d ON p.department_id = d.id`);
    res.json(rows);
});
router.post('/programs', verifyToken, requireRole('admin'), async (req, res) => {
    const { department_id, name, code, course_type, entry_type, total_intake, academic_year } = req.body;
    const [result] = await db.query(
        'INSERT INTO programs (department_id, name, code, course_type, entry_type, total_intake, academic_year) VALUES (?,?,?,?,?,?,?)',
        [department_id, name, code, course_type, entry_type, total_intake, academic_year]
    );
    res.json({ id: result.insertId });
});

// Quotas
router.get('/quotas', verifyToken, async (req, res) => {
    const [rows] = await db.query(`
        SELECT q.*, p.name as program_name, p.total_intake 
        FROM quotas q JOIN programs p ON q.program_id = p.id`);
    res.json(rows);
});
router.post('/quotas', verifyToken, requireRole('admin'), async (req, res) => {
    const { program_id, quota_name, total_seats } = req.body;

    // Fix: force these to numbers
    const programId = Number(program_id);
    const totalSeats = Number(total_seats);

    const [existing] = await db.query('SELECT SUM(total_seats) as used FROM quotas WHERE program_id = ?', [programId]);
    const [prog] = await db.query('SELECT total_intake FROM programs WHERE id = ?', [programId]);

    const used = Number(existing[0].used) || 0;  // Fix: SUM can return string from mysql2
    const intake = Number(prog[0].total_intake);

    console.log({ used, totalSeats, intake }); // helpful for debugging

    if (used + totalSeats > intake) {
        return res.status(400).json({ 
            message: `Quota exceeds intake. Remaining: ${intake - used} seats` 
        });
    }

    const [result] = await db.query(
        'INSERT INTO quotas (program_id, quota_name, total_seats) VALUES (?,?,?)',
        [programId, quota_name, totalSeats]
    );
    res.json({ id: result.insertId });
});

export default router;