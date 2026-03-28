let userModel = require('../schemas/users')
let roleModel = require('../schemas/roles')
let ExcelJS = require('exceljs')
let { sendPasswordMail } = require('../utils/mailHandler')

// Generate random 16-character password
function generateRandomPassword(length = 16) {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * charset.length);
        password += charset[randomIndex];
    }
    return password;
}

module.exports = {
    CreateAnUser: async function (username, password, email, role, session,
        fullName, avatarUrl, status, loginCount) {
        let newItem = new userModel({
            username: username,
            password: password,
            email: email,
            fullName: fullName,
            avatarUrl: avatarUrl,
            status: status,
            role: role,
            loginCount: loginCount
        });
        await newItem.save({ session });
        return newItem;
    },
    GetAnUserByUsername: async function (username) {
        return await userModel.findOne({
            isDeleted: false,
            username: username
        })
    },
    GetAnUserById: async function (id) {
        return await userModel.findOne({
            isDeleted: false,
            _id: id
        }).populate('role')
    },
    GetAnUserByEmail: async function (email) {
        return await userModel.findOne({
            isDeleted: false,
            email: email
        })
    },
    GetAnUserByToken: async function (token) {
        let user = await userModel.findOne({
            isDeleted: false,
            forgotPasswordToken: token
        })
        if (user.forgotPasswordTokenExp > Date.now()) {
            return user;
        }
        return false;
    },
    ImportUsersFromExcel: async function (filePath) {
        try {
            // Read Excel file using ExcelJS
            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.readFile(filePath);

            const worksheet = workbook.worksheets[0];
            const users = [];

            // Parse worksheet data (skip header row)
            worksheet.eachRow((row, rowNumber) => {
                if (rowNumber > 1) { // Skip header row
                    users.push({
                        username: row.getCell(1).value,
                        email: row.getCell(2).value
                    });
                }
            });

            // Get 'user' role
            let userRole = await roleModel.findOne({ name: 'user' });
            if (!userRole) {
                // Create 'user' role if it doesn't exist
                userRole = new roleModel({ name: 'user', description: 'Regular user role' });
                await userRole.save();
            }

            const results = {
                success: [],
                failed: []
            };

            // Process each user
            for (let userData of users) {
                try {
                    // Check if user already exists
                    const existingUser = await userModel.findOne({
                        $or: [
                            { username: userData.username },
                            { email: userData.email }
                        ]
                    });

                    if (existingUser) {
                        results.failed.push({
                            username: userData.username,
                            email: userData.email,
                            error: 'User already exists'
                        });
                        continue;
                    }

                    // Generate random password
                    const password = generateRandomPassword(16);

                    // Create new user
                    const newUser = new userModel({
                        username: userData.username,
                        email: userData.email,
                        password: password,
                        role: userRole._id,
                        status: true
                    });

                    await newUser.save();

                    // Send password via email
                    try {
                        await sendPasswordMail(userData.email, userData.username, password);
                        results.success.push({
                            username: userData.username,
                            email: userData.email,
                            message: 'User created and email sent'
                        });
                    } catch (emailError) {
                        results.failed.push({
                            username: userData.username,
                            email: userData.email,
                            error: 'User created but email failed: ' + emailError.message
                        });
                    }
                } catch (error) {
                    results.failed.push({
                        username: userData.username,
                        email: userData.email,
                        error: error.message
                    });
                }
            }

            return results;
        } catch (error) {
            throw new Error('Failed to import users: ' + error.message);
        }
    }
}