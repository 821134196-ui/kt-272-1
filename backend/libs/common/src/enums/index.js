"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseCode = exports.SortOrder = exports.AfterSalesStatus = exports.ShipmentStatus = exports.ApprovalStatus = exports.OrderStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["SUPER_ADMIN"] = "SUPER_ADMIN";
    UserRole["ADMIN"] = "ADMIN";
    UserRole["EMPLOYEE"] = "EMPLOYEE";
    UserRole["SUPPLIER"] = "SUPPLIER";
    UserRole["FINANCE"] = "FINANCE";
    UserRole["HR"] = "HR";
})(UserRole || (exports.UserRole = UserRole = {}));
var OrderStatus;
(function (OrderStatus) {
    OrderStatus["DRAFT"] = "DRAFT";
    OrderStatus["PENDING_APPROVAL"] = "PENDING_APPROVAL";
    OrderStatus["APPROVED"] = "APPROVED";
    OrderStatus["REJECTED"] = "REJECTED";
    OrderStatus["PROCESSING"] = "PROCESSING";
    OrderStatus["SHIPPED"] = "SHIPPED";
    OrderStatus["DELIVERED"] = "DELIVERED";
    OrderStatus["CANCELLED"] = "CANCELLED";
    OrderStatus["COMPLETED"] = "COMPLETED";
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
var ApprovalStatus;
(function (ApprovalStatus) {
    ApprovalStatus["PENDING"] = "PENDING";
    ApprovalStatus["APPROVED"] = "APPROVED";
    ApprovalStatus["REJECTED"] = "REJECTED";
    ApprovalStatus["CANCELLED"] = "CANCELLED";
    ApprovalStatus["IN_PROGRESS"] = "IN_PROGRESS";
})(ApprovalStatus || (exports.ApprovalStatus = ApprovalStatus = {}));
var ShipmentStatus;
(function (ShipmentStatus) {
    ShipmentStatus["PENDING"] = "PENDING";
    ShipmentStatus["PACKING"] = "PACKING";
    ShipmentStatus["SHIPPED"] = "SHIPPED";
    ShipmentStatus["IN_TRANSIT"] = "IN_TRANSIT";
    ShipmentStatus["DELIVERED"] = "DELIVERED";
    ShipmentStatus["FAILED"] = "FAILED";
    ShipmentStatus["RETURNED"] = "RETURNED";
})(ShipmentStatus || (exports.ShipmentStatus = ShipmentStatus = {}));
var AfterSalesStatus;
(function (AfterSalesStatus) {
    AfterSalesStatus["PENDING"] = "PENDING";
    AfterSalesStatus["PROCESSING"] = "PROCESSING";
    AfterSalesStatus["APPROVED"] = "APPROVED";
    AfterSalesStatus["REJECTED"] = "REJECTED";
    AfterSalesStatus["REFUNDING"] = "REFUNDING";
    AfterSalesStatus["REFUNDED"] = "REFUNDED";
    AfterSalesStatus["EXCHANGING"] = "EXCHANGING";
    AfterSalesStatus["EXCHANGED"] = "EXCHANGED";
    AfterSalesStatus["CLOSED"] = "CLOSED";
})(AfterSalesStatus || (exports.AfterSalesStatus = AfterSalesStatus = {}));
var SortOrder;
(function (SortOrder) {
    SortOrder["ASC"] = "ASC";
    SortOrder["DESC"] = "DESC";
})(SortOrder || (exports.SortOrder = SortOrder = {}));
var ResponseCode;
(function (ResponseCode) {
    ResponseCode[ResponseCode["SUCCESS"] = 200] = "SUCCESS";
    ResponseCode[ResponseCode["BAD_REQUEST"] = 400] = "BAD_REQUEST";
    ResponseCode[ResponseCode["UNAUTHORIZED"] = 401] = "UNAUTHORIZED";
    ResponseCode[ResponseCode["FORBIDDEN"] = 403] = "FORBIDDEN";
    ResponseCode[ResponseCode["NOT_FOUND"] = 404] = "NOT_FOUND";
    ResponseCode[ResponseCode["INTERNAL_SERVER_ERROR"] = 500] = "INTERNAL_SERVER_ERROR";
})(ResponseCode || (exports.ResponseCode = ResponseCode = {}));
//# sourceMappingURL=index.js.map