
const admin = require('firebase-admin');
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

async function createAdmin() {
    const email = 'admin@monochrome.com';
    const password = 'password123';

    try {
        const user = await admin.auth().getUserByEmail(email);
        await admin.auth().updateUser(user.uid, { password });
        console.log('User password updated successfully:', user.uid);
    } catch (error) {
        if (error.code === 'auth/user-not-found') {
            const user = await admin.auth().createUser({
                email,
                password,
                displayName: 'System Admin'
            });
            console.log('Successfully created new user:', user.uid);
        } else {
            console.error('Error fetching user:', error);
        }
    }
    process.exit();
}

createAdmin();
