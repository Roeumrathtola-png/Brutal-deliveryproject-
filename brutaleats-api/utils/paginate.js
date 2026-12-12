const query = { status: 'published' };
const options = {
  page: 1,
  limit: 10,
  sort: { createdAt: -1 },
  select: 'title status author createdAt',
  lean: true,
};

const result = await Post.paginate(query, options);