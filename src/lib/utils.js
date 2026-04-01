export const getUserFromToken = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return await User.findById(decoded._id).select('-passwordHash');
};
