
const User = require('../models/User');
const Document = require('../models/Document');
const Flashcard = require('../models/Flashcard');
const Quiz = require('../models/Quiz');
const Message = require('../models/Message');
const Concept = require('../models/Concept');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { cloudinary } = require('../config/multer');

// ... (register, login, getMe, updateProfile remain same or slightly optimized)
exports.register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ name, email, password: hashedPassword });
        await user.save();

        const payload = { user: { id: user.id } };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5d' });

        res.status(201).json({
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        const payload = { user: { id: user.id } };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5d' });

        res.json({
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch (err) {
        next(err);
    }
};

exports.getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        next(err);
    }
};


exports.updateProfile = async (req, res, next) => {
    try {
        const { name, oldPassword, newPassword } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 1. CONDITIONAL LOGIC: If user is trying to change password
        if (newPassword) {
            // Require old password for security
            if (!oldPassword) {
                return res.status(400).json({ 
                    message: 'Current password is required to set a new password' 
                });
            }

            const isMatch = await bcrypt.compare(oldPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({ message: 'Current password is incorrect' });
            }

            // Hash and update new password
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
        }

        // 2. Name Change: Always allowed without password
        if (name) {
            user.name = name;
        }

        await user.save();

        res.json({
            success: true,
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete account and ALL data (Requires Password)
// @route   DELETE /api/auth/profile
// @access  Private
exports.deleteProfile = async (req, res, next) => {
    try {
        const { password } = req.body; // Always required for deletion

        if (!password) {
            return res.status(400).json({ message: 'Please provide your password to delete account' });
        }

        const user = await User.findById(req.user.id);
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect password' });
        }

        // CASCADE DELETE: Purge everything
        const userDocs = await Document.find({ user: user._id });
        
        // Wipe Cloudinary Files
        if (userDocs.length > 0) {
            const cloudDeletes = userDocs.map(doc => 
                cloudinary.uploader.destroy(doc.cloudinaryId, { resource_type: 'raw' })
            );
            await Promise.all(cloudDeletes);
        }

        // Wipe Database Collections
        await Promise.all([
            Document.deleteMany({ user: user._id }),
            Flashcard.deleteMany({ user: user._id }),
            Quiz.deleteMany({ user: user._id }),
            Message.deleteMany({ user: user._id }),
            Concept.deleteMany({ user: user._id }),
            User.findByIdAndDelete(user._id)
        ]);

        res.json({ success: true, message: 'Account deleted forever' });
    } catch (err) {
        next(err);
    }
};