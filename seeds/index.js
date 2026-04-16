const mongoose = require('mongoose');
const cities = require('./cities');
const { places, descriptors } = require('./seedHelpers');
const Campground = require('../models/campground');
mongoose.connect('mongodb://localhost:27017/yelp-camp', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useCreateIndex: true,
})
    .then(() => {
        console.log('Mongo Connection Open');
    })
    .catch(err => {
        console.log('Mongo Connection Error');
        console.log(err);
    });

const sample = array => array[Math.floor(Math.random() * array.length)];

const seedDB = async () => {
    await Campground.deleteMany({});
    for (let i = 0; i < 50; i++) {
        const randomCityIndex = Math.floor(Math.random() * cities.length);
        const camp = new Campground({
            author: '69d338dd7de7d90fe441d279',
            location: `${cities[randomCityIndex].city}, ${cities[randomCityIndex].prefecture}`,
            // title: `${descriptors[Math.floor(Math.random() * descriptors.length)]} ${places[Math.floor(Math.random() * places.length)]}`,
            title: `${sample(descriptors)}. ${sample(places)}`,
            description: '二人もそっちを見ていました。おや、あの河原は月夜だろうかそっちを見てくすっとわらいました。こんなにむなしく命をすてず、どうかこの次には、まだまだ小さな子どもたちや親たちやなんかいて、鷺がみんな、脚をこういうふうになって、すすきと川と、かわるがわる窓の外で足をふんばってそらを見上げて信号しているのを見たって。どうしたのだと思ってたりしていたんでない早くあすこへ行って半分ばかりのんでしまいましてね、おいおい、そこ、つるはしはよしたまえ。そうだ、ぼくの方を見ると、さっきから、訊こうと思って渡しましたら、向こうの野原から、ぱっと白く明るくなりました。.',
            geometry: {
                type: 'Point',
                coordinates: [cities[randomCityIndex].longitude, cities[randomCityIndex].latitude]
            },
            price: Math.floor(Math.random() * 2000) + 1000,
            // image: `https://picsum.photos/400?random=${Math.random()}`,
            images: [
                {
                    url: 'https://res.cloudinary.com/dqp3cfqe5/image/upload/v1775809534/YelpCamp/lkprjuqilj2ov8gmr0ci.jpg',
                    filename: 'YelpCamp/lkprjuqilj2ov8gmr0ci'
                },
                {
                    url: 'https://res.cloudinary.com/dqp3cfqe5/image/upload/v1775809534/YelpCamp/gdtykhphr8bnueoezzmv.jpg',
                    filename: 'YelpCamp/gdtykhphr8bnueoezzmv'
                },
                {
                    url: 'https://res.cloudinary.com/dqp3cfqe5/image/upload/v1775809534/YelpCamp/nfusxyzzu8meoizcfk7c.jpg',
                    filename: 'YelpCamp/nfusxyzzu8meoizcfk7c'
                },
                {
                    url: 'https://res.cloudinary.com/dqp3cfqe5/image/upload/v1775809534/YelpCamp/z4mmk3aaa9bj7ifbsrrz.jpg',
                    filename: 'YelpCamp/z4mmk3aaa9bj7ifbsrrz'
                }]

        });
        await camp.save();
    }
}
// 数据库连接成功后，调用seedDB函数来填充数据库，并在完成后关闭数据库连接。
seedDB().then(() => {
    mongoose.connection.close();
});