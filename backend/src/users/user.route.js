const express =  require('express');
const User = require('./user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const verifyAdminToken = require('../middleware/verifyAdminToken');

const router =  express.Router();

const JWT_SECRET = process.env.JWT_SECRET_KEY

router.post("/admin", async (req, res) => {
    const {username, password} = req.body;
    if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
        return res.status(400).send({message: "Username and password are required"});
    }

    try {
        const admin =  await User.findOne({username});
        if (!admin || admin.role !== "admin" || !(await bcrypt.compare(password, admin.password))) {
            return res.status(401).send({message: "Invalid username or password"});
        }

        const token =  jwt.sign(
            {id: admin._id, username: admin.username, role: admin.role}, 
            JWT_SECRET,
            {expiresIn: "1h"}
        )

        return res.status(200).json({
            message: "Authentication successful",
            token: token,
            user: {
                username: admin.username,
                role: admin.role
            }
        })
        
    } catch (error) {
       console.error("Failed to login as admin", error)
       res.status(500).send({message: "Failed to login as admin"})
    }
})

router.patch('/admin/password', verifyAdminToken, async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
        return res.status(400).json({ message: 'Current and new passwords are required.' });
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
        return res.status(400).json({ message: 'New password must be between 8 and 128 characters.' });
    }

    try {
        const admin = await User.findById(req.user.id);
        if (!admin || admin.role !== 'admin') {
            return res.status(404).json({ message: 'Admin account not found.' });
        }

        const passwordMatches = await bcrypt.compare(currentPassword, admin.password);
        if (!passwordMatches) {
            return res.status(401).json({ message: 'Current password is incorrect.' });
        }

        admin.password = newPassword;
        await admin.save();
        res.status(200).json({ message: 'Admin password updated successfully.' });
    } catch (error) {
        console.error('Failed to update admin password', error);
        res.status(500).json({ message: 'Failed to update admin password.' });
    }
});

module.exports = router;