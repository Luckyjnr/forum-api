const jwt = require('jsonwebtoken');
const User = require('../models/User');

const graphqlAuth = async (req) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return { user: null };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    return { user };
  } catch (error) {
    return { user: null };
  }
};

module.exports = graphqlAuth;
