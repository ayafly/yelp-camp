const mongoose = require('mongoose');

const { Schema } = mongoose;
const passportLocalMongoose = require('passport-local-mongoose');



const userSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true
    }
});
userSchema.plugin(passportLocalMongoose, {
    errorMessages: {
        UserExistsError: 'そのユーザーは既に存在しています。',
        AttemptTooSoonError: 'ログイン試行が多すぎます。しばらくしてから再度お試しください。',
        TooManyAttemptsError: 'ログイン試行が多すぎます。アカウントがロックされました。',
        NoSaltValueStoredError: 'パスワードのハッシュ化に必要なソルト値が保存されていません。',
        IncorrectPasswordError: 'パスワードが正しくありません。',
        IncorrectUsernameError: 'ユーザー名が正しくありません。',
        MissingUsernameError: 'ユーザー名が必要です。'
    }
});
module.exports = mongoose.model('User', userSchema);