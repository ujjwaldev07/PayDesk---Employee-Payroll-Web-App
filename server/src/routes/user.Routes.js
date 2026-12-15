const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth.middleware');
const { registerUser,
        loginUser,
        getuserRecords,
        createEmployee,
        deleteEmployee } = require('../controllers/auth.Controller');

router.post('/user/register', registerUser);
router.post('/user/login', loginUser);
router.get('/:table', auth, getuserRecords);
router.post('/employees', auth, createEmployee);
router.delete('/employees/:id', auth, deleteEmployee);


module.exports = router;



