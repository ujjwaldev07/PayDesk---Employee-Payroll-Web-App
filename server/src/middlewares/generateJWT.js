const jwtToken = (userData) => {
    
    return jwt.sign(userData, process.env.JWT_SECRET_KEY);
}

module.exports = jwtToken;