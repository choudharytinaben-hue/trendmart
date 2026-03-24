import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Set "mo:core/Set";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Float;
    imageUrl : Text;
    category : Text;
    stock : Nat;
  };

  module Product {
    public func compareById(p1 : Product, p2 : Product) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  type Cart = {
    items : Map.Map<Nat, Nat>;
  };

  // Authorization component
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // State
  var nextProductId = 1;

  var products = Map.empty<Nat, Product>();
  let carts = Map.empty<Principal, Cart>();

  // Seed initial products
  public shared ({ caller }) func initialize() : async () {
    let timestamp = Time.now();
    if (timestamp > 0) { Runtime.trap("Already initialized") };
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can initialize data");
    };
    let initialProducts : [(Nat, Product)] = [
      (
        1,
        {
          id = 1;
          name = "Smartphone";
          description = "Latest model smartphone";
          price = 699.99;
          imageUrl = "https://example.com/smartphone.jpg";
          category = "Electronics";
          stock = 50;
        },
      ),
      (
        2,
        {
          id = 2;
          name = "T-Shirt";
          description = "Comfortable cotton t-shirt";
          price = 19.99;
          imageUrl = "https://example.com/tshirt.jpg";
          category = "Clothing";
          stock = 200;
        },
      ),
      (
        3,
        {
          id = 3;
          name = "Smartwatch";
          description = "Waterproof smartwatch";
          price = 199.99;
          imageUrl = "https://example.com/smartwatch.jpg";
          category = "Gadgets";
          stock = 30;
        },
      ),
    ];
    products := Map.fromIter(initialProducts.values());
    nextProductId := 4;
  };

  // Add product (admin)
  public shared ({ caller }) func addProduct(productInput : Product) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can add products");
    };
    let id = nextProductId;
    let product = {
      productInput with
      id;
    };
    products.add(id, product);
    nextProductId += 1;
    id;
  };

  // Edit product (admin)
  public shared ({ caller }) func editProduct(id : Nat, productInput : Product) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can edit products");
    };
    if (not products.containsKey(id)) {
      Runtime.trap("Product does not exist");
    };
    let updatedProduct = {
      productInput with
      id;
    };
    products.add(id, updatedProduct);
  };

  // Delete product (admin)
  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can delete products");
    };
    if (not products.containsKey(id)) {
      Runtime.trap("Product does not exist");
    };
    products.remove(id);
  };

  // Get all products (sorted by id)
  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray().sort(Product.compareById);
  };

  // Get products by category
  public query ({ caller }) func getProductsByCategory(category : Text) : async [Product] {
    products.values().toArray().filter(
      func(product) {
        product.category == category;
      }
    ).sort(Product.compareById);
  };

  // Get single product by id
  public query ({ caller }) func getProductById(id : Nat) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) { product };
    };
  };

  // Get categories
  public query ({ caller }) func getCategories() : async [Text] {
    let categorySet = Set.empty<Text>();
    for ((_, product) in products.entries()) {
      categorySet.add(product.category);
    };
    categorySet.toArray().sort();
  };

  // Add item to cart
  public shared ({ caller }) func addItemToCart(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add items to cart");
    };
    let cart = switch (carts.get(caller)) {
      case (null) { { items = Map.empty<Nat, Nat>() } };
      case (?cart) { cart };
    };
    let existingQuantity = switch (cart.items.get(productId)) {
      case (null) { 0 };
      case (?q) { q };
    };
    cart.items.add(productId, existingQuantity + quantity);
    carts.add(caller, cart);
  };

  // Remove item from cart
  public shared ({ caller }) func removeItemFromCart(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove items from cart");
    };
    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart does not exist") };
      case (?cart) {
        cart.items.remove(productId);
        carts.add(caller, cart);
      };
    };
  };

  // Update item quantity in cart
  public shared ({ caller }) func updateCartItemQuantity(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update cart items");
    };
    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart does not exist") };
      case (?cart) {
        if (quantity == 0) {
          cart.items.remove(productId);
        } else {
          cart.items.add(productId, quantity);
        };
        carts.add(caller, cart);
      };
    };
  };

  // Get current user's cart (with product details)
  public query ({ caller }) func getCallerCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their cart");
    };
    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart does not exist") };
      case (?cart) {
        cart.items.toArray().map(func((pid, qty)) { { productId = pid; quantity = qty } });
      };
    };
  };

  // Clear cart
  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear their cart");
    };
    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart does not exist") };
      case (?_) {
        carts.remove(caller);
      };
    };
  };
};
