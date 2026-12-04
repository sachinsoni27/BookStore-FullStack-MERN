const express =  require('express');
const User = require('./user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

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

module.exports = router;