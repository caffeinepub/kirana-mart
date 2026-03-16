import List "mo:core/List";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Char "mo:core/Char";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Blob "mo:core/Blob";
import Random "mo:core/Random";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Type definitions
  type UserId = Principal;
  type ProductId = Nat;
  type CouponId = Nat;
  type OrderId = Nat;
  type TransactionId = Nat;

  type UserRole = {
    #admin;
    #user;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    referralCode : Text;
    referredBy : ?UserId;
    isMember : Bool;
    isActive : Bool;
    referralBalance : Nat; // in paise
    heroBalance : Nat; // in paise
    createdAt : Time.Time;
  };

  type Product = {
    id : ProductId;
    name : Text;
    category : Text;
    price : Nat; // in paise
    stock : Nat;
    description : Text;
    isActive : Bool;
  };

  type Coupon = {
    id : CouponId;
    userId : UserId;
    value : Nat; // in paise
    isUsed : Bool;
    usedAt : ?Time.Time;
    orderId : ?OrderId;
  };

  type OrderItem = {
    productId : ProductId;
    productName : Text;
    quantity : Nat;
    unitPrice : Nat; // in paise
  };

  type OrderStatus = {
    #pending;
    #confirmed;
    #delivered;
  };

  type Order = {
    id : OrderId;
    userId : UserId;
    items : [OrderItem];
    subtotal : Nat; // in paise
    discountAmount : Nat; // in paise
    couponsUsed : [CouponId];
    finalAmount : Nat; // in paise
    status : OrderStatus;
    createdAt : Time.Time;
  };

  type WalletType = {
    #referral;
    #hero;
  };

  type WalletTransaction = {
    id : TransactionId;
    userId : UserId;
    walletType : WalletType;
    amount : Nat; // in paise
    description : Text;
    createdAt : Time.Time;
  };

  // State
  let userProfiles = Map.empty<UserId, UserProfile>();
  let passwordHashes = Map.empty<UserId, Text>();
  let emailToUser = Map.empty<Text, UserId>();
  let referralCodeToUser = Map.empty<Text, UserId>();

  let products = Map.empty<ProductId, Product>();
  var nextProductId : Nat = 1;

  let coupons = Map.empty<CouponId, Coupon>();
  var nextCouponId : Nat = 1;

  let orders = Map.empty<OrderId, Order>();
  var nextOrderId : Nat = 1;

  let walletTransactions = Map.empty<TransactionId, WalletTransaction>();
  var nextTransactionId : Nat = 1;

  // Helper functions
  func generateReferralCode(userId : Principal) : Text {
    let userBytes = userId.toBlob();
    let timestamp = Time.now();
    let timestampChars = Int.abs(timestamp).toText().chars().toArray();
    let combined = userBytes.toArray().concat(timestampChars);

    // Pad the code with zeros if necessary
    var code = (combined.foldLeft<Nat8, Nat>(0, func(acc, b) { (acc * 31 + Nat8.toNat(b)) % 1000000 })).toText();
    let codeLength = code.size();
    if (codeLength < 6) {
      let numZeros = 6 - codeLength;
      let zeros = Array.repeat('0', numZeros);
      let zerosText = Text.fromArray(zeros);
      code := zerosText # code;
    };
    code;
  };

  func isValidEmail(email : Text) : Bool {
    email.contains(#char '@');
  };

  func getDayStart(timestamp : Time.Time) : Time.Time {
    let nanosPerDay : Int = 24 * 60 * 60 * 1_000_000_000;
    (timestamp / nanosPerDay) * nanosPerDay;
  };

  // User Profile Functions (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Auth Functions
  public shared ({ caller }) func registerUser(name : Text, email : Text, password : Text, referralCode : ?Text) : async UserId {
    if (not isValidEmail(email)) {
      Runtime.trap("Invalid email format");
    };

    switch (emailToUser.get(email)) {
      case (?_) { Runtime.trap("Email already registered") };
      case null {};
    };

    let referredBy : ?UserId = switch (referralCode) {
      case (?code) {
        switch (referralCodeToUser.get(code)) {
          case (?referrerId) { ?referrerId };
          case null { Runtime.trap("Invalid referral code") };
        };
      };
      case null { null };
    };

    let newReferralCode = generateReferralCode(caller);

    let profile : UserProfile = {
      name;
      email;
      referralCode = newReferralCode;
      referredBy;
      isMember = false;
      isActive = true;
      referralBalance = 0;
      heroBalance = 0;
      createdAt = Time.now();
    };

    userProfiles.add(caller, profile);
    passwordHashes.add(caller, password); // In production, hash this!
    emailToUser.add(email, caller);
    referralCodeToUser.add(newReferralCode, caller);

    // Assign user role
    AccessControl.assignRole(accessControlState, caller, caller, #user);

    caller;
  };

  public shared ({ caller }) func getMe() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    userProfiles.get(caller);
  };

  // Membership Functions
  public shared ({ caller }) func purchaseMembership() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can purchase membership");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (?p) { p };
      case null { Runtime.trap("User profile not found") };
    };

    if (profile.isMember) {
      Runtime.trap("Already a member");
    };

    // Issue 12 coupons of ₹100 each (10000 paise)
    let couponsArray = Array.repeat((), 12);
    var i = 0;
    for (_ in couponsArray.values()) {
      let coupon : Coupon = {
        id = nextCouponId;
        userId = caller;
        value = 10000; // ₹100 in paise
        isUsed = false;
        usedAt = null;
        orderId = null;
      };
      coupons.add(nextCouponId, coupon);
      nextCouponId += 1;
      i += 1;
    };

    // Credit referrer if exists
    switch (profile.referredBy) {
      case (?referrerId) {
        switch (userProfiles.get(referrerId)) {
          case (?referrerProfile) {
            let updatedReferrer : UserProfile = {
              referrerProfile with
              referralBalance = referrerProfile.referralBalance + 7500 // ₹75 in paise
            };
            userProfiles.add(referrerId, updatedReferrer);

            // Add wallet transaction
            let transaction : WalletTransaction = {
              id = nextTransactionId;
              userId = referrerId;
              walletType = #referral;
              amount = 7500;
              description = "Referral bonus for " # profile.name;
              createdAt = Time.now();
            };
            walletTransactions.add(nextTransactionId, transaction);
            nextTransactionId += 1;
          };
          case null {};
        };
      };
      case null {};
    };

    // Update user profile
    let updatedProfile : UserProfile = {
      profile with isMember = true
    };
    userProfiles.add(caller, updatedProfile);
  };

  // Product Functions
  public query ({ caller }) func getProducts() : async [Product] {
    Array.fromIter(products.values().filter(func(p : Product) : Bool { p.isActive }));
  };

  public query ({ caller }) func getProductsByCategory(category : Text) : async [Product] {
    Array.fromIter(
      products.values().filter(
        func(p : Product) : Bool { p.isActive and Text.equal(p.category, category) }
      )
    );
  };

  public query ({ caller }) func getCategories() : async [Text] {
    let categoriesMap = Map.empty<Text, Bool>();
    for (product in products.values()) {
      if (product.isActive) {
        categoriesMap.add(product.category, true);
      };
    };
    Array.fromIter(categoriesMap.keys());
  };

  public shared ({ caller }) func addProduct(name : Text, category : Text, price : Nat, stock : Nat, description : Text) : async ProductId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let product : Product = {
      id = nextProductId;
      name;
      category;
      price;
      stock;
      description;
      isActive = true;
    };

    products.add(nextProductId, product);
    nextProductId += 1;
    product.id;
  };

  public shared ({ caller }) func updateProduct(
    id : ProductId,
    name : ?Text,
    category : ?Text,
    price : ?Nat,
    stock : ?Nat,
    description : ?Text,
    isActive : ?Bool,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    switch (products.get(id)) {
      case null { Runtime.trap("Product not found") };
      case (?product) {
        let updated : Product = {
          id = product.id;
          name = switch (name) { case (?n) n; case null product.name };
          category = switch (category) { case (?c) c; case null product.category };
          price = switch (price) { case (?p) p; case null product.price };
          stock = switch (stock) { case (?s) s; case null product.stock };
          description = switch (description) { case (?d) d; case null product.description };
          isActive = switch (isActive) { case (?a) a; case null product.isActive };
        };
        products.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : ProductId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };

    switch (products.get(id)) {
      case null { Runtime.trap("Product not found") };
      case (?product) {
        let updated : Product = {
          product with isActive = false
        };
        products.add(id, updated);
      };
    };
  };

  // Order Functions
  public shared ({ caller }) func placeOrder(items : [{ productId : ProductId; quantity : Nat }], couponIds : [CouponId]) : async OrderId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (?p) { p };
      case null { Runtime.trap("User profile not found") };
    };

    if (not profile.isMember) {
      Runtime.trap("Only members can place orders");
    };

    // Validate coupon usage limit (max 3 per day)
    let todayStart = getDayStart(Time.now());
    var couponsUsedToday = 0;
    for (coupon in coupons.values()) {
      if (coupon.userId == caller and coupon.isUsed) {
        switch (coupon.usedAt) {
          case (?usedTime) {
            if (usedTime >= todayStart) {
              couponsUsedToday += 1;
            };
          };
          case null {};
        };
      };
    };

    if (couponsUsedToday + couponIds.size() > 3) {
      Runtime.trap("Maximum 3 coupons per day exceeded");
    };

    // Build order items and calculate subtotal
    var orderItems : [OrderItem] = [];
    var subtotal : Nat = 0;

    for (item in items.vals()) {
      let product = switch (products.get(item.productId)) {
        case (?p) { p };
        case null { Runtime.trap("Product not found") };
      };

      if (not product.isActive) {
        Runtime.trap("Product is not active");
      };

      if (item.quantity > product.stock) {
        Runtime.trap("Insufficient stock for product: " # product.name);
      };

      let itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems := orderItems.concat([{
        productId = item.productId;
        productName = product.name;
        quantity = item.quantity;
        unitPrice = product.price;
      }]);

      // Update stock
      let updatedProduct : Product = {
        product with stock = product.stock - item.quantity
      };
      products.add(item.productId, updatedProduct);
    };

    // Validate coupons and calculate discount
    var discountAmount : Nat = 0;
    for (couponId in couponIds.vals()) {
      let coupon = switch (coupons.get(couponId)) {
        case (?c) { c };
        case null { Runtime.trap("Coupon not found") };
      };

      if (coupon.userId != caller) {
        Runtime.trap("Coupon does not belong to user");
      };

      if (coupon.isUsed) {
        Runtime.trap("Coupon already used");
      };

      discountAmount += coupon.value;
    };

    // Validate minimum order for coupons
    if (couponIds.size() > 0 and subtotal < 100000) { // ₹1000 in paise
      Runtime.trap("Minimum order of ₹1000 required to use coupons");
    };

    let finalAmount = if (subtotal > discountAmount) {
      subtotal - discountAmount;
    } else {
      0;
    };

    // Create order
    let order : Order = {
      id = nextOrderId;
      userId = caller;
      items = orderItems;
      subtotal;
      discountAmount;
      couponsUsed = couponIds;
      finalAmount;
      status = #pending;
      createdAt = Time.now();
    };

    orders.add(nextOrderId, order);
    nextOrderId += 1;

    // Mark coupons as used
    for (couponId in couponIds.vals()) {
      switch (coupons.get(couponId)) {
        case (?coupon) {
          let updatedCoupon : Coupon = {
            coupon with
            isUsed = true;
            usedAt = ?Time.now();
            orderId = ?order.id;
          };
          coupons.add(couponId, updatedCoupon);
        };
        case null {};
      };
    };

    // Credit hero wallet (2% of finalAmount to direct referrer)
    switch (profile.referredBy) {
      case (?referrerId) {
        switch (userProfiles.get(referrerId)) {
          case (?referrerProfile) {
            let heroCredit = (finalAmount * 2) / 100;
            let updatedReferrer : UserProfile = {
              referrerProfile with
              heroBalance = referrerProfile.heroBalance + heroCredit
            };
            userProfiles.add(referrerId, updatedReferrer);

            // Add wallet transaction
            let transaction : WalletTransaction = {
              id = nextTransactionId;
              userId = referrerId;
              walletType = #hero;
              amount = heroCredit;
              description = "Hero bonus from order #" # order.id.toText();
              createdAt = Time.now();
            };
            walletTransactions.add(nextTransactionId, transaction);
            nextTransactionId += 1;
          };
          case null {};
        };
      };
      case null {};
    };

    order.id;
  };

  public query ({ caller }) func getMyOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    Array.fromIter(orders.values().filter(func(o : Order) : Bool { o.userId == caller }));
  };

  public query ({ caller }) func getOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };

    Array.fromIter(orders.values());
  };

  public shared ({ caller }) func updateOrderStatus(id : OrderId, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(id)) {
      case null { Runtime.trap("Order not found") };
      case (?order) {
        let updated : Order = {
          order with status
        };
        orders.add(id, updated);
      };
    };
  };

  // Coupon Functions
  public query ({ caller }) func getMyCoupons() : async [Coupon] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view coupons");
    };

    Array.fromIter(coupons.values().filter(func(c : Coupon) : Bool { c.userId == caller }));
  };

  public query ({ caller }) func getCouponsUsedToday() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check coupon usage");
    };

    let todayStart = getDayStart(Time.now());
    var count = 0;
    for (coupon in coupons.values()) {
      if (coupon.userId == caller and coupon.isUsed) {
        switch (coupon.usedAt) {
          case (?usedTime) {
            if (usedTime >= todayStart) {
              count += 1;
            };
          };
          case null {};
        };
      };
    };
    count;
  };

  // Wallet Functions
  public query ({ caller }) func getMyWallet() : async {
    referralBalance : Nat;
    heroBalance : Nat;
    transactions : [WalletTransaction];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view wallet");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (?p) { p };
      case null { Runtime.trap("User profile not found") };
    };

    let transactions = Array.fromIter(
      walletTransactions.values().filter(func(t : WalletTransaction) : Bool { t.userId == caller })
    );

    {
      referralBalance = profile.referralBalance;
      heroBalance = profile.heroBalance;
      transactions;
    };
  };

  public query ({ caller }) func getWalletTransactions() : async [WalletTransaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };

    Array.fromIter(walletTransactions.values().filter(func(t : WalletTransaction) : Bool { t.userId == caller }));
  };

  // Referral Functions
  public query ({ caller }) func getMyReferrals() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view referrals");
    };

    Array.fromIter(
      userProfiles.values().filter(
        func(p : UserProfile) : Bool {
          switch (p.referredBy) {
            case (?referrerId) { referrerId == caller };
            case null { false };
          };
        }
      )
    );
  };

  public query ({ caller }) func getMyReferralCode() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view referral code");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (?p) { p };
      case null { Runtime.trap("User profile not found") };
    };

    profile.referralCode;
  };

  // Admin Functions
  public query ({ caller }) func getUsers() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };

    Array.fromIter(userProfiles.values());
  };

  public shared ({ caller }) func toggleUserActive(userId : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle user status");
    };

    switch (userProfiles.get(userId)) {
      case null { Runtime.trap("User not found") };
      case (?profile) {
        let updated : UserProfile = {
          profile with isActive = not profile.isActive
        };
        userProfiles.add(userId, updated);
      };
    };
  };

  public query ({ caller }) func getDashboardStats() : async {
    totalUsers : Nat;
    totalMembers : Nat;
    totalOrders : Nat;
    totalRevenue : Nat;
    totalCouponsIssued : Nat;
    totalCouponsUsed : Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view dashboard stats");
    };

    var totalUsers = 0;
    var totalMembers = 0;
    for (profile in userProfiles.values()) {
      totalUsers += 1;
      if (profile.isMember) {
        totalMembers += 1;
      };
    };

    let totalOrders = orders.size();

    var totalRevenue : Nat = 0;
    for (order in orders.values()) {
      totalRevenue += order.finalAmount;
    };

    let totalCouponsIssued = coupons.size();

    var totalCouponsUsed = 0;
    for (coupon in coupons.values()) {
      if (coupon.isUsed) {
        totalCouponsUsed += 1;
      };
    };

    {
      totalUsers;
      totalMembers;
      totalOrders;
      totalRevenue;
      totalCouponsIssued;
      totalCouponsUsed;
    };
  };

  public query ({ caller }) func getAllCouponUsage() : async [{
    coupon : Coupon;
    userName : Text;
    userEmail : Text;
  }] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view coupon usage");
    };

    Array.fromIter(
      coupons.values().map<Coupon, { coupon : Coupon; userName : Text; userEmail : Text }>(
        func(coupon : Coupon) : { coupon : Coupon; userName : Text; userEmail : Text } {
          let profile = switch (userProfiles.get(coupon.userId)) {
            case (?p) { p };
            case null {
              {
                name = "Unknown";
                email = "unknown@example.com";
                referralCode = "";
                referredBy = null;
                isMember = false;
                isActive = false;
                referralBalance = 0;
                heroBalance = 0;
                createdAt = 0;
              };
            };
          };
          {
            coupon;
            userName = profile.name;
            userEmail = profile.email;
          };
        }
      )
    );
  };
};
