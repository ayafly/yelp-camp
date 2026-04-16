const mongoose = require('mongoose');
const Review = require('./review');
const { Schema } = mongoose;
const opts = { toJSON: { virtuals: true } };

const imageSchema = new Schema({
    url: String,
    filename: String
});
imageSchema.virtual('thumbnail').get(function () {
    return this.url.replace('/upload', '/upload/w_200');
});

const campgroundSchema = new Schema({
    title: String,
    images: [imageSchema],
    geometry: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },
    price: Number,
    description: String,
    location: String,
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: 'Review'
        }
    ]
}, opts);
campgroundSchema.virtual('properties.popupMarkup').get(function () {
    return `<strong><a href="/campgrounds/${this._id}">${this.title}キャンプ場</a></strong>
    <p>${this.description.substring(0, 20)}...</p>`
});
//doc指的是被删除的文档(自己定义的名字可以改动)，如果doc存在，就删除与该文档相关的所有评论。$in操作符用于匹配reviews数组中的任何一个ID。
campgroundSchema.post('findOneAndDelete', async function (doc) {
    if (doc) {
        await Review.deleteMany({ _id: { $in: doc.reviews } });
    }
});


//module.exports是Node.js中用于导出模块的对象，可以将一个对象、函数或变量赋值给module.exports，
// 使其成为模块的公共接口。在其他文件中通过require()函数引入该模块时，就可以访问到module.exports所导出的内容。
module.exports = mongoose.model('Campground', campgroundSchema);

