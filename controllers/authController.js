const User = require('../models/User');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

// Configure nodemailer transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'sushmit112233@gmail.com',
        pass: 'sushmit11@22'
    }
});

// Generate a 6-digit OTP as a string
const generateOTP = () => crypto.randomInt(100000, 1000000).toString();

exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        let user = await User.findOne({ email });

        if (user) return res.status(400).json({ message: 'User already exists' });

        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

        // Create new user with OTP and expiry
        user = new User({
            name,
            email,
            password,
            otp,
            otpExpiry,
            isVerified: false
        });

        await user.save();

        await transporter.sendMail({
            from: 'sushmit112233@gmail.com',
            to: email,
            subject: 'OTP verification',
            text: `Your OTP is ${otp}`
        });

        res.status(201).json({ message: 'User registered. Please verify OTP sent to email' });
    } catch (error) {
        res.status(500).json({ message: 'Error registering user', error });
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(400).json({ message: 'User not found' });
        if (user.isVerified) return res.status(400).json({ message: 'User already verified' });

        if (user.otp !== otp || !user.otpExpiry || user.otpExpiry < new Date()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();

        res.json({ message: 'Email verified successfully. You can now log in' });
    } catch (error) {
        res.status(500).json({ message: 'Error verifying OTP', error });
    }
};

exports.resendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(400).json({ message: 'User not found' });
        if (user.isVerified) return res.status(400).json({ message: 'User already verified' });

        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        user.otp = otp;
        user.otpExpiry = otpExpiry;
        await user.save();

        await transporter.sendMail({
            from: 'sushmit112233@gmail.com',
            to: email,
            subject: 'OTP verification (Resent)',
            text: `Your new OTP is ${otp}`
        });

        res.json({ message: 'OTP resent successfully. Please check your email.' });
    } catch (error) {
        res.status(500).json({ message: 'Error resending OTP', error });
    }
//login user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        if (!user.isVerified) {
            return res.status(400).json({ message: 'Please verify your email before logging in' });
        }
        req.session.user = {id:user._id,email:user.email,name:user.name};
        res.json({message:'Login successful'});
    } catch(error) {
        res.status(500).json({message:'Error logging in',error});
    }
};

//Logout User
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ message: 'Error logging in' });
        res.jon({ message: 'Logout successfully' });
    });
};


exports.dashboard = async (req, res) => {
    res.json({ message: `Welcome to the dashboard, ${req.session.user.name}` });
};
}

