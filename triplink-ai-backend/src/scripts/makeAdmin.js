require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const makeAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const email = process.env.ADMIN_EMAIL || 'mishalakbar205@gmail.com';
        
        const user = await User.findOne({ email });
        if (!user) {
            console.log(`User ${email} not found!`);
            process.exit(1);
        }

        user.role = 'admin';
        await user.save();
        
        console.log(`✅ Success! ${email} has been upgraded to an ADMIN.`);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

makeAdmin();
