const { ObjectId } = require('mongodb');
const { getDB } = require('../data/connection');

async function addAccount(username, passwordHash) {
    const db = getDB();
    await db.collection('accounts').insertOne({
        username,
        password: passwordHash,
        role: "user",
        createdAt: new Date()
    });
}

async function getAccountById(id) {
    const db = getDB();
    return db.collection('accounts').findOne({ _id: new ObjectId(id) });
}

async function getAccountByUsername(username) {
    const db = getDB();
    return db.collection('accounts').findOne({ username });
}

module.exports = { 
    addAccount, 
    getAccountById, 
    getAccountByUsername 
};
