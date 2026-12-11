//move the helper functions to a separate file so that they can be reused in other parts of the application. This will help keep the code organized and maintainable.

export const checkRequiredFields = (req, res, requiredFields) => {
  const isEmpty = (value) =>
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '');

  const missingFields = requiredFields.filter((field) =>
    isEmpty(req.body[field]),
  );
  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Missing required fields: ${missingFields.join(', ')}`,
    });
  }
};
