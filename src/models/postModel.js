const { ObjectId } = require('mongodb');
const { getDB } = require('../data/connection');

async function addPost(title, content, category, authorId) {
    const db = getDB();
    await db.collection('posts').insertOne({title, content, category, authorId: new ObjectId(authorId), createdAt: new Date()
    });
}

async function getAllPosts() {
    const db = getDB();
    return db.collection('posts').find().sort({ createdAt: -1 }).toArray();
}

async function getPostById(id) {
    const db = getDB();
    return db.collection('posts').findOne({ _id: new ObjectId(id) });
}

async function getThreeLastPosts(limit = 3) {
    const db = getDB();
    return db.collection('posts').find().sort({ createdAt: -1 }).limit(limit).toArray();
}

async function updatePost(id, title, content, category) {
    const db = getDB();
    await db.collection('posts').updateOne(
        { _id: new ObjectId(id) },
        { $set: { title, content, category } }
    );
}

async function deletePost(id) {
    const db = getDB();
    await db.collection('posts').deleteOne({ _id: new ObjectId(id) });
}

module.exports = {
    addPost,
    getAllPosts,
    getPostById,
    getThreeLastPosts,
    updatePost,
    deletePost
};
