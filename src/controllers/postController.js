const postModel = require('../models/postModel');
const authController = require('./authController');

const TITLE_MIN = 3;
const TITLE_MAX = 50;
const CONTENT_MIN = 10;
const CONTENT_MAX = 5000;

function isValidTitle(title) {
  if (!title) return false;
  const t = title.trim();
  return t.length >= TITLE_MIN && t.length <= TITLE_MAX;
}

function isValidContent(content) {
  if (!content) return false;
  const c = content.trim();
  return c.length >= CONTENT_MIN && c.length <= CONTENT_MAX;
}

function validatePostInput(title, content, category) {
  if (!title || !content || !category) return 'Fill all fields.';
  if (!isValidTitle(title)) return `Title must be ${TITLE_MIN}-${TITLE_MAX} characters.`;
  if (!isValidContent(content)) return `Content must be ${CONTENT_MIN}-${CONTENT_MAX} characters.`;
  return null;
}

function formatDate(date) {
  return new Date(date).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

async function attachAuthorAndDate(post) {
  post.formattedDate = formatDate(post.createdAt);
  post.authorName = await authController.getUsernameById(post.authorId);
  return post;
}

async function showHomePage(req, res, next) {
  try {
    const posts = await postModel.getThreeLastPosts();

    for (const post of posts) {
      await attachAuthorAndDate(post);
    }

    res.render('pages/index', { posts });
  } catch (err) {
    next(err);
  }
}

async function showCreatePost(req, res) {
  res.render('pages/createPost', { error: null });
}

async function createPost(req, res, next) {
  try {
    const user = req.session.user;
    if (!user) return res.redirect('/');

    const { title, category, content } = req.body;
    const t = (title || '').trim();
    const c = (content || '').trim();

    const error = validatePostInput(t, c, category);
    if (error) {
      return res.status(400).render('pages/createPost', { error });
    }

    await postModel.addPost(t, c, category, user.id);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
}

async function searchPosts(req, res, next) {
  try {
    const queryRaw = req.query.query || '';
    const categoryRaw = req.query.category || '';
    const authorRaw = req.query.author || '';
    const sort = req.query.sort || 'newest';

    const query = queryRaw.trim().toLowerCase();
    const category = categoryRaw.trim();
    const author = authorRaw.trim().toLowerCase();

    let posts = await postModel.getAllPosts();

    if (query) {
      posts = posts.filter(p =>
        (p.title || '').toLowerCase().includes(query) ||
        (p.content || '').toLowerCase().includes(query)
      );
    }

    if (category) {
      posts = posts.filter(p => p.category === category);
    }

    if (author) {
      const filtered = [];
      for (const p of posts) {
        const username = await authController.getUsernameById(p.authorId);
        if ((username || '').toLowerCase().includes(author)) {
          filtered.push(p);
        }
      }
      posts = filtered;
    }

    if (sort === 'oldest') {
      posts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sort === 'title_asc') {
      posts.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (sort === 'title_desc') {
      posts.sort((a, b) => (b.title || '').localeCompare(a.title || ''));
    } else {
      posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    for (const post of posts) {
      await attachAuthorAndDate(post);
    }

    res.render('pages/searchPosts', { posts, query, category, author, sort });
  } catch (err) {
    next(err);
  }
}

async function showPostDetails(req, res, next) {
  try {
    const postId = req.params.id;
    const post = await postModel.getPostById(postId);

    if (!post) return res.redirect('/');

    await attachAuthorAndDate(post);
    res.render('pages/post', { post });
  } catch (err) {
    next(err);
  }
}

async function showEditPost(req, res, next) {
  try {
    const user = req.session.user;
    if (!user) return res.redirect('/');

    const post = await postModel.getPostById(req.params.id);
    if (!post) return res.redirect('/');

    if (post.authorId.toString() !== user.id) return res.redirect('/');

    res.render('pages/editPost', { post, error: null });
  } catch (err) {
    next(err);
  }
}

async function updatePost(req, res, next) {
  try {
    const user = req.session.user;
    if (!user) return res.redirect('/');

    const post = await postModel.getPostById(req.params.id);
    if (!post) return res.redirect('/');

    if (post.authorId.toString() !== user.id) return res.redirect('/');

    const { title, content, category } = req.body;
    const t = (title || '').trim();
    const c = (content || '').trim();

    post.title = t;
    post.content = c;
    post.category = category;

    const error = validatePostInput(t, c, category);
    if (error) {
      return res.status(400).render('pages/editPost', { post, error });
    }

    await postModel.updatePost(req.params.id, t, c, category);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
}

async function deletePost(req, res, next) {
  try {
    const user = req.session.user;
    if (!user) return res.redirect('/');

    const post = await postModel.getPostById(req.params.id);
    if (!post) return res.redirect('/');

    const isAuthor = post.authorId.toString() === user.id;
    const isAdmin = user.role === 'admin';

    if (!isAuthor && !isAdmin) return res.redirect('/');

    await postModel.deletePost(req.params.id);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  showHomePage,
  showCreatePost,
  createPost,
  searchPosts,
  showPostDetails,
  showEditPost,
  updatePost,
  deletePost
};
