const mongoose = require('mongoose');

const publicationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  authors: {
    type: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Researcher'
    }],
    required: true,
    validate: [array => array.length > 0, 'At least one author is required']
  },
  year: {
    type: Number,
    required: true,
    validate: {
      validator: function (v) {
        return v >= 1900 && v <= new Date().getFullYear() + 1;
      },
      message: props => `${props.value} is not a valid year!`
    }
  },
  publisher: {
    type: String,
    required: true
  },
  pdfLink: {
    type: String
  },
  tags: {
    type: [String],
    default: []
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Researcher',
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Publication', publicationSchema);
