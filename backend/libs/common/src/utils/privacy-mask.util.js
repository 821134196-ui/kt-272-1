"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrivacyMaskUtil = void 0;
class PrivacyMaskUtil {
    static maskPhone(phone) {
        if (!phone || phone.length < 7) {
            return phone;
        }
        return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
    }
    static maskName(name) {
        if (!name || name.length <= 1) {
            return name;
        }
        return name.charAt(0) + '*'.repeat(name.length - 1);
    }
    static maskIdCard(idCard) {
        if (!idCard || idCard.length < 15) {
            return idCard;
        }
        if (idCard.length === 15) {
            return idCard.replace(/(\d{4})\d{10}(\d{1})/, '$1**********$2');
        }
        return idCard.replace(/(\d{4})\d{10}(\d{4})/, '$1**********$2');
    }
    static maskAddress(address) {
        if (!address) {
            return address;
        }
        const match = address.match(/^(.*?[省市区])/);
        if (match) {
            return match[1] + '*'.repeat(Math.max(0, address.length - match[1].length));
        }
        return address;
    }
    static maskEmail(email) {
        if (!email || !email.includes('@')) {
            return email;
        }
        const [username, domain] = email.split('@');
        if (username.length <= 2) {
            return username + '@' + domain;
        }
        return username.charAt(0) + '*'.repeat(username.length - 2) + username.charAt(username.length - 1) + '@' + domain;
    }
    static maskBankCard(bankCard) {
        if (!bankCard || bankCard.length < 10) {
            return bankCard;
        }
        return bankCard.replace(/(\d{4})\d+(\d{4})/, '$1**** ****$2');
    }
}
exports.PrivacyMaskUtil = PrivacyMaskUtil;
//# sourceMappingURL=privacy-mask.util.js.map