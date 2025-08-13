
const User = require('../models/User');

class AuthController {
    static async showLogin(req, res) {
        res.render('login');
    }

    static async showRegister(req, res) {
        res.render('register');
    }

    static async login(req, res) {
        try {
            const { email, password } = req.body;
            
            const user = await User.findByEmail(email);
            if (!user) {
                return res.render('login', { error: 'Invalid email or password' });
            }
            
            const isMatch = await User.verifyPassword(password, user.password);
            if (!isMatch) {
                return res.render('login', { error: 'Invalid email or password' });
            }
            
            req.session.userId = user.id;
            req.session.username = user.username;
            req.session.role = user.role;
            
            if (user.role === 'admin') {
                res.redirect('/admin');
            } else {
                res.redirect('/');
            }
        } catch (error) {
            console.log(error);
            res.status(500).send('Server error');
        }
    }

    static async register(req, res) {
        try {
            const { username, email, password, confirmPassword } = req.body;
            
            if (password !== confirmPassword) {
                return res.render('register', { error: 'Passwords do not match' });
            }
            
            await User.create({ username, email, password });
            res.redirect('/login');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.render('register', { error: 'Email already exists' });
            }
            console.log(error);
            res.status(500).send('Server error');
        }
    }

    static logout(req, res) {
        req.session.destroy();
        res.redirect('/');
    }
}

module.exports = AuthController;
