import multer from 'multer';

export const notFound = (req, res) => res.status(404).json({ success: false, error: 'Route not found' });

// Express 5 forwards errors from async handlers here, so controllers need no try/catch.
export const errorHandler = (err, req, res, next) => {
    let status = err.status || 500;
    let message = err.message;

    if (err instanceof multer.MulterError || err.name === 'ValidationError') status = 400;
    else if (err.name === 'CastError') [status, message] = [400, 'Invalid identifier or value'];
    else if (err.code === 11000) [status, message] = [409, 'This record already exists'];

    if (status >= 500) {
        console.error(err);
        message = 'Internal server error';
    }
    res.status(status).json({ success: false, error: message });
};
