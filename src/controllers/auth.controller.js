import bcrypt from 'bcrypt'
import { User, validateSignup, validateLogin } from '../models/user.model.js'
import _ from 'lodash'




export const signup = async (req, res) => {

  try {
    const { error } = validateSignup(req.body);
    if (error) {
      const messages = error.details.map(detail => detail.message);
      return res.status(400).json({ message: 'Validation failed', errors: messages });
    }
    const { username, email, password } = req.body


    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await User.create({ username, email, passwordHash });
    const userSafe = _.omit(newUser.toObject(), [
      'passwordHash',
      '__v',
      'createdAt',
      'updatedAt',
      'lastSeen'
    ]);
    const token = newUser.generateAccessToken()

    res.cookie('x-auth-token', token, {
      // httpOnly: true, // Prevent access from JS
      httpOnly: false, // Prevent access from JS
      secure: process.env.NODE_ENV === 'production', // Use HTTPS in production
      sameSite: 'strict', // Prevent CSRF in most cases
      maxAge: 24 * 60 * 60 * 1000 // 1 day in milliseconds
    });
    res.status(201).json({ message: 'User created successfully', user: userSafe });

  } catch (error) {
    console.log(error.message)
    res.status(500).send('internal server error')
  }


}
export const login = async (req, res) => {
  try {
    // ✅ Validate input
    const { error } = validateLogin(req.body);
    if (error) {
      const messages = error.details.map(detail => detail.message);
      return res.status(400).json({ message: 'Validation failed', errors: messages });
    }

    const { emailOrUsername, password } = req.body;

    // 🔍 Find user (keep full instance for method access)
    const user = await User.findOne({
      $or: [{ email: emailOrUsername }, { username: emailOrUsername }]
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password.toString(), user.passwordHash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // 🔐 Generate token using instance method
    const token = user.generateAccessToken();

    // 🍪 Set cookie
    res.cookie('x-auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });



    // 🟢 Update status
    user.status = 'online';
    user.lastSeen = new Date();
    await user.save();

    // 🧼 Normalize and sanitize user object
    const raw = user.toObject();
    const userSafe = {
      id: raw._id.toString(),
      username: raw.username,
      email: raw.email,
      profilePic: raw.profilePic || "",
      status: raw.status || "online"
    };
    // ✅ Send response
    res.status(200).json({
      message: 'Login successful',
      user: userSafe
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};


//TODO Delete old images
export const logout = async (req, res) => {
  try {
    const userId = req.user.id; // assuming middleware sets req.user


    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.status = 'offline';
    user.lastSeen = new Date();
    await user.save();

    res.clearCookie('x-auth-token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {

    res.status(500).json({ message: 'Internal Serving Error' });
    console.log(error.message)
  }
};
export const updateProfile = async (req, res) => {
  try {
    const imagePath = req.file ? `/uploads/profilePics/${req.file.filename}` : null;
    if (!imagePath) return res.status(400).send('No image provided')
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { profilePic: imagePath },
      { new: true }
    ).select('-passwordHash');

    res.json({ message: 'Profile updated', user: updatedUser });
  } catch (err) {
    console.error('Update error:', err.message);
    res.status(500).json({ message: 'Internal server error' });
  }
}
// export const checkAuth = async (req, res) => {
//     try {
//         const user = await User.findById(req.user.id).select('-passwordHash');
//         if (user) return res.status(200).json(user)

//     } catch (error) {
//         console.error('error checking auth:', err.message);
//         res.status(500).json({ message: 'Internal server error' });
//     }

// }
export const checkAuth = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash').lean();

    if (user) {
      const normalizedUser = {
        ...user,
        id: user._id.toString(),
      };
      delete normalizedUser._id;

      return res.status(200).json(normalizedUser);
    }

    res.status(404).json({ message: 'User not found' });
  } catch (error) {
    console.error('error checking auth:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
};


