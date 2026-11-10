import jwt from 'jsonwebtoken'
import appError from '../utils/appError.js'
const isLoggedin = (req, res, next) => {
    const { token } = req.headers;
    if (!token) {
        throw new appError("Not logged in! login first", 401)
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_USER_SECRET);
    } catch (error) {
        throw new appError("Invalid token", 401)
    }

    req.userId = decoded.id;
    next();
}
export default isLoggedin