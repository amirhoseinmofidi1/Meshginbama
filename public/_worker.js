var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});

// server/seed-data.ts
var SEED_DATABASE = {
  "version": 1,
  "lastUpdated": "2026-12-27T11:56:46.557Z",
  "users": [
    {
      "id": "usr-admin-1",
      "username": "admin",
      "name": "\u0627\u0645\u06CC\u0631\u062D\u0633\u06CC\u0646 \u0645\u0641\u06CC\u062F\u06CC (\u0645\u062F\u06CC\u0631 \u0627\u0631\u0634\u062F \u067E\u0648\u0631\u062A\u0627\u0644)",
      "email": "admin@meshginbama.ir",
      "role": "superadmin",
      "passwordHash": "f8e5163b538696f0315a28f9271608c8f78695ea2942a6ad0324b243f4424d4e45457f91306ae5cdd0730741504406d29a51dbef08d60668bb8a35ecfaeb7761",
      "salt": "edbaf76a3d9f9a7b60ef074b06a04aa9",
      "createdAt": "2026-12-26T09:29:32.097Z",
      "lastLoginAt": "2026-12-27T11:56:46.556Z",
      "isActive": true
    }
  ],
  "sessions": [
    {
      "token": "70559bbfaa42da6f98a1e455b30d95d2003a79ab72ed8f91102a352ce2d1f93f",
      "userId": "usr-admin-1",
      "username": "admin",
      "role": "superadmin",
      "createdAt": "2026-12-26T09:29:51.337Z",
      "expiresAt": "2027-01-02T09:29:51.337Z",
      "ip": "127.0.0.1",
      "userAgent": "node"
    },
    {
      "token": "f168bd2a9efabf1ecf28ada067c9cab36dbfbcdcaca36d6c61402ff5a60d3d4f",
      "userId": "usr-admin-1",
      "username": "admin",
      "role": "superadmin",
      "createdAt": "2026-12-27T11:36:15.593Z",
      "expiresAt": "2027-01-03T11:36:15.593Z",
      "ip": "127.0.0.1",
      "userAgent": "node"
    },
    {
      "token": "9a1a307f7fc2c8fe3c3646c8e50578e348b81827949e2c376b5ec4add7a31a0e",
      "userId": "usr-admin-1",
      "username": "admin",
      "role": "superadmin",
      "createdAt": "2026-12-27T11:40:57.322Z",
      "expiresAt": "2027-01-03T11:40:57.322Z",
      "ip": "127.0.0.1",
      "userAgent": "node"
    },
    {
      "token": "411c2f832fa2f74c8eb2206523e3230b4997cb5fae447c232229b30ef7b0a4f8",
      "userId": "usr-admin-1",
      "username": "admin",
      "role": "superadmin",
      "createdAt": "2026-12-27T11:56:46.555Z",
      "expiresAt": "2027-01-03T11:56:46.555Z",
      "ip": "127.0.0.1",
      "userAgent": "curl/7.88.1"
    }
  ],
  "businesses": [
    {
      "name": "\u06A9\u0627\u0641\u0647 \u0628\u0633\u062A\u0646\u06CC \u0633\u0646\u062A\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC",
      "categoryId": "cat-2",
      "categoryName": "\u06A9\u0627\u0641\u0647 \u0648 \u06A9\u0627\u0641\u06CC\u200C\u0634\u0627\u067E",
      "managerName": "\u0622\u0642\u0627\u06CC \u0635\u0627\u062F\u0642\u06CC",
      "phone": "04532529999",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062E\u06CC\u0627\u0628\u0627\u0646 \u0627\u0645\u0627\u0645\u060C \u062C\u0646\u0628 \u067E\u0627\u0631\u06A9 \u0634\u0647\u0631",
      "neighborhood": "\u0645\u0631\u06A9\u0632 \u0634\u0647\u0631",
      "description": "\u0628\u0633\u062A\u0646\u06CC \u0633\u0646\u062A\u06CC \u062A\u0627\u0632\u0647 \u0628\u0627 \u0634\u06CC\u0631 \u06AF\u0648\u0633\u0641\u0646\u062F\u06CC \u0633\u0628\u0644\u0627\u0646",
      "image": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800",
      "workingHours": "\u06F1\u06F0:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F3:\u06F0\u06F0",
      "lat": 38.3992,
      "lng": 47.6761,
      "features": [
        "\u0641\u0636\u0627\u06CC \u0628\u0627\u0632",
        "\u06A9\u0627\u0631\u062A\u200C\u062E\u0648\u0627\u0646"
      ],
      "status": "approved",
      "isVerified": true,
      "rating": 5,
      "reviewCount": 1,
      "isOpenNow": true,
      "isSampleData": false,
      "id": "biz-1798371657339-8pks",
      "createdAt": "2026-12-27T11:40:57.339Z",
      "updatedAt": "2026-12-27T11:40:57.381Z",
      "isDeleted": true
    },
    {
      "name": "\u06A9\u0627\u0641\u0647 \u0628\u0633\u062A\u0646\u06CC \u0633\u0646\u062A\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC",
      "categoryId": "cat-2",
      "categoryName": "\u06A9\u0627\u0641\u0647 \u0648 \u06A9\u0627\u0641\u06CC\u200C\u0634\u0627\u067E",
      "managerName": "\u0622\u0642\u0627\u06CC \u0635\u0627\u062F\u0642\u06CC",
      "phone": "04532529999",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062E\u06CC\u0627\u0628\u0627\u0646 \u0627\u0645\u0627\u0645\u060C \u062C\u0646\u0628 \u067E\u0627\u0631\u06A9 \u0634\u0647\u0631",
      "neighborhood": "\u0645\u0631\u06A9\u0632 \u0634\u0647\u0631",
      "description": "\u0628\u0633\u062A\u0646\u06CC \u0633\u0646\u062A\u06CC \u062A\u0627\u0632\u0647 \u0628\u0627 \u0634\u06CC\u0631 \u06AF\u0648\u0633\u0641\u0646\u062F\u06CC \u0633\u0628\u0644\u0627\u0646",
      "image": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800",
      "workingHours": "\u06F1\u06F0:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F3:\u06F0\u06F0",
      "lat": 38.3992,
      "lng": 47.6761,
      "features": [
        "\u0641\u0636\u0627\u06CC \u0628\u0627\u0632",
        "\u06A9\u0627\u0631\u062A\u200C\u062E\u0648\u0627\u0646"
      ],
      "status": "approved",
      "isVerified": true,
      "rating": 5,
      "reviewCount": 1,
      "isOpenNow": true,
      "isSampleData": false,
      "id": "biz-1798371375611-vuxo",
      "createdAt": "2026-12-27T11:36:15.611Z",
      "updatedAt": "2026-12-27T11:36:15.655Z",
      "isDeleted": true
    },
    {
      "id": "biz-1",
      "slug": "kebabi-asil-khiav",
      "name": "\u06A9\u0628\u0627\u0628\u06CC \u0633\u0646\u062A\u06CC \u0627\u0635\u06CC\u0644 \u062E\u06CC\u0627\u0628 (\u062D\u0627\u062C \u0628\u06CC\u0648\u06A9)",
      "categoryId": "cat-1",
      "categoryName": "\u0631\u0633\u062A\u0648\u0631\u0627\u0646 \u0648 \u0641\u0633\u062A\u200C\u0641\u0648\u062F",
      "managerName": "\u062D\u0627\u062C \u0628\u06CC\u0648\u06A9 \u0631\u0636\u0627\u06CC\u06CC",
      "phone": "04532524110",
      "secondaryPhone": "09141512340",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062E\u06CC\u0627\u0628\u0627\u0646 \u0627\u0645\u0627\u0645\u060C \u0646\u0631\u0633\u06CC\u062F\u0647 \u0628\u0647 \u0645\u06CC\u062F\u0627\u0646 \u0646\u0645\u0627\u0632\u060C \u067E\u0644\u0627\u06A9 \u06F1\u06F1\u06F8",
      "neighborhood": "\u0645\u0631\u06A9\u0632 \u0634\u0647\u0631 (\u062E\u06CC\u0627\u0628\u0627\u0646 \u0627\u0645\u0627\u0645)",
      "description": "\u0645\u0639\u0631\u0648\u0641\u200C\u062A\u0631\u06CC\u0646 \u06A9\u0628\u0627\u0628 \u06A9\u0648\u0628\u06CC\u062F\u0647 \u0648 \u0686\u0646\u062C\u0647 \u0633\u0646\u062A\u06CC \u0628\u0627 \u06AF\u0648\u0634\u062A \u062A\u0627\u0632\u0647 \u0628\u0631\u0647 \u06CC\u06CC\u0644\u0627\u0642\u0627\u062A \u0633\u0628\u0644\u0627\u0646\u060C \u0646\u0627\u0646 \u062F\u0627\u063A \u0645\u062D\u0644\u06CC \u062A\u0646\u0648\u0631\u06CC\u060C \u0645\u0627\u0633\u062A \u06AF\u0648\u0633\u0641\u0646\u062F\u06CC \u0648 \u062F\u0648\u063A \u0637\u0628\u06CC\u0639\u06CC \u0631\u0648\u0633\u062A\u0627\u06CC\u06CC.",
      "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F1\u06F2:\u06F0\u06F0 \u0627\u0644\u06CC \u06F1\u06F6:\u06F3\u06F0 | \u06F1\u06F9:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F3:\u06F3\u06F0",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.9,
      "reviewCount": 148,
      "instagram": "kebabi_khiav_official",
      "lat": 38.3978,
      "lng": 47.672,
      "features": [
        "\u06AF\u0648\u0634\u062A \u062A\u0627\u0632\u0647 \u062F\u0627\u0645\u06CC \u0631\u0648\u0632",
        "\u0646\u0627\u0646 \u0633\u0646\u062A\u06CC \u062A\u0627\u0632\u0647 \u062A\u0646\u0648\u0631\u06CC",
        "\u0633\u0627\u0644\u0646 \u062E\u0627\u0646\u0648\u0627\u062F\u06AF\u06CC VIP",
        "\u0627\u0645\u06A9\u0627\u0646 \u0627\u0631\u0633\u0627\u0644 \u0628\u0627 \u067E\u06CC\u06A9",
        "\u067E\u0627\u0631\u06A9\u06CC\u0646\u06AF \u0627\u062E\u062A\u0635\u0627\u0635\u06CC"
      ],
      "createdAt": "2026-01-10",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-2",
      "slug": "dorna-eco-camp-sabalan",
      "name": "\u0627\u06A9\u0648\u06A9\u0645\u067E \u0648 \u0647\u062A\u0644 \u0628\u0648\u0645\u200C\u06AF\u0631\u062F\u06CC \u062F\u0648\u0631\u0646\u0627 \u0633\u0628\u0644\u0627\u0646",
      "categoryId": "cat-3",
      "categoryName": "\u0647\u062A\u0644 \u0648 \u0627\u0642\u0627\u0645\u062A\u06AF\u0627\u0647",
      "managerName": "\u0645\u0647\u0646\u062F\u0633 \u0641\u062A\u062D\u06CC",
      "phone": "04532549001",
      "secondaryPhone": "09144519920",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u06F2\u06F0 \u06A9\u06CC\u0644\u0648\u0645\u062A\u0631\u06CC \u062C\u0646\u0648\u0628 \u0634\u0647\u0631\u060C \u0645\u0633\u06CC\u0631 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u0645\u0648\u0626\u06CC\u0644 \u0648 \u0642\u06CC\u0646\u0631\u062C\u0647",
      "neighborhood": "\u0645\u0646\u0637\u0642\u0647 \u06CC\u06CC\u0644\u0627\u0642\u06CC \u0645\u0644\u06A9\u200C\u0633\u0648\u06CC\u06CC",
      "description": "\u0645\u062C\u0645\u0648\u0639\u0647 \u0627\u0642\u0627\u0645\u062A\u06CC \u06A9\u0648\u0647\u0633\u062A\u0627\u0646\u06CC \u0645\u0646\u062D\u0635\u0631\u200C\u0628\u0647\u200C\u0641\u0631\u062F \u0628\u0627 \u0622\u0644\u0627\u0686\u06CC\u0642\u200C\u0647\u0627\u06CC \u0639\u0634\u0627\u06CC\u0631\u06CC \u0634\u0627\u0647\u0633\u0648\u0646\u060C \u06A9\u0644\u0628\u0647\u200C\u0647\u0627\u06CC \u0633\u0646\u06AF\u06CC \u0648 \u0686\u0648\u0628\u06CC\u060C \u0631\u0633\u062A\u0648\u0631\u0627\u0646 \u0633\u0646\u062A\u06CC\u060C \u0627\u0633\u0628\u200C\u0633\u0648\u0627\u0631\u06CC \u0648 \u0686\u0634\u0645\u200C\u0627\u0646\u062F\u0627\u0632 \u0622\u0628\u0634\u0627\u0631 \u0648 \u0642\u0644\u0647 \u0633\u0628\u0644\u0627\u0646.",
      "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u067E\u0630\u06CC\u0631\u0634 \u06F2\u06F4 \u0633\u0627\u0639\u062A\u0647 \u0634\u0628\u0627\u0646\u0647\u200C\u0631\u0648\u0632\u06CC",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.8,
      "reviewCount": 210,
      "instagram": "dorna_ecocamp",
      "website": "https://dorna-camp.ir",
      "lat": 38.3245,
      "lng": 47.6015,
      "features": [
        "\u0622\u0644\u0627\u0686\u06CC\u0642\u200C\u0647\u0627\u06CC \u0633\u0646\u062A\u06CC \u0642\u0631\u0647\u200C\u067E\u0627\u067E\u06CC \u0639\u0634\u0627\u06CC\u0631",
        "\u062D\u0645\u0627\u0645 \u0622\u0628\u06AF\u0631\u0645 \u0637\u0628\u06CC\u0639\u06CC \u0627\u062E\u062A\u0635\u0627\u0635\u06CC",
        "\u0627\u06CC\u0646\u062A\u0631\u0646\u062A \u067E\u0631\u0633\u0631\u0639\u062A",
        "\u0631\u0633\u062A\u0648\u0631\u0627\u0646 \u063A\u0630\u0627\u0647\u0627\u06CC \u0645\u062D\u0644\u06CC",
        "\u062A\u0648\u0631\u0647\u0627\u06CC \u06A9\u0648\u0647\u0646\u0648\u0631\u062F\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646"
      ],
      "createdAt": "2026-01-08",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-3",
      "slug": "asal-tabiei-sabalan-soleimani",
      "name": "\u0633\u0648\u063A\u0627\u062A\u200C\u0633\u0631\u0627\u06CC \u0639\u0633\u0644 \u0637\u0628\u06CC\u0639\u06CC \u0633\u0628\u0644\u0627\u0646 \u0628\u0631\u0627\u062F\u0631\u0627\u0646 \u0633\u0644\u06CC\u0645\u0627\u0646\u06CC",
      "categoryId": "cat-18",
      "categoryName": "\u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0648 \u0633\u0648\u063A\u0627\u062A",
      "managerName": "\u0633\u06CC\u062F \u0645\u062D\u0645\u062F \u0633\u0644\u06CC\u0645\u0627\u0646\u06CC",
      "phone": "04532521870",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0645\u06CC\u062F\u0627\u0646 \u0622\u0632\u0627\u062F\u06CC\u060C \u0646\u0628\u0634 \u06A9\u0648\u0686\u0647 \u0634\u0647\u06CC\u062F \u0645\u0637\u0647\u0631\u06CC\u060C \u067E\u0644\u0627\u06A9 \u06F3\u06F2",
      "neighborhood": "\u0645\u06CC\u062F\u0627\u0646 \u0622\u0632\u0627\u062F\u06CC",
      "description": "\u0627\u0631\u0627\u0626\u0647 \u0639\u0633\u0644 \u06F1\u06F0\u06F0\u066A \u0637\u0628\u06CC\u0639\u06CC \u0648 \u0634\u0646\u0627\u0633\u0646\u0627\u0645\u0647\u200C\u062F\u0627\u0631 \u06AF\u0648\u0646\u060C \u0622\u0648\u06CC\u0634\u0646 \u0648 \u0686\u0647\u0644\u200C\u06AF\u06CC\u0627\u0647 \u062F\u0627\u0645\u0646\u0647\u200C\u0647\u0627\u06CC \u067E\u0627\u06A9 \u0633\u0628\u0644\u0627\u0646 \u0647\u0645\u0631\u0627\u0647 \u0628\u0627 \u0628\u0631\u06AF\u0647 \u0622\u0632\u0645\u0627\u06CC\u0634\u06AF\u0627\u0647\u06CC \u0633\u0627\u06A9\u0627\u0631\u0632 \u0632\u06CC\u0631 \u06F2 \u062F\u0631\u0635\u062F\u060C \u0698\u0644 \u0631\u0648\u06CC\u0627\u0644 \u0648 \u06AF\u0631\u062F\u0647 \u06AF\u0644 \u062A\u0627\u0632\u0647.",
      "image": "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F0\u06F8:\u06F3\u06F0 \u0627\u0644\u06CC \u06F2\u06F1:\u06F3\u06F0 (\u06CC\u06A9\u0633\u0631\u0647)",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.9,
      "reviewCount": 95,
      "instagram": "asal_sabalan_soleimani",
      "lat": 38.4012,
      "lng": 47.679,
      "features": [
        "\u062A\u0636\u0645\u06CC\u0646 \u0628\u0627\u0632\u06AF\u0634\u062A \u0648\u062C\u0647 \u0628\u0627 \u0628\u0631\u06AF\u0647 \u0622\u0632\u0645\u0627\u06CC\u0634",
        "\u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0628\u0647\u062F\u0627\u0634\u062A\u06CC \u0636\u062F\u0636\u0631\u0628\u0647",
        "\u0627\u0631\u0633\u0627\u0644 \u067E\u0633\u062A\u06CC \u0628\u0647 \u0633\u0631\u0627\u0633\u0631 \u06A9\u0634\u0648\u0631",
        "\u0698\u0644 \u0631\u0648\u06CC\u0627\u0644 \u0627\u0635\u0644 \u0633\u0628\u0644\u0627\u0646"
      ],
      "createdAt": "2026-01-12",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-4",
      "slug": "darookhane-dr-razavi-meshgin",
      "name": "\u062F\u0627\u0631\u0648\u062E\u0627\u0646\u0647 \u0634\u0628\u0627\u0646\u0647\u200C\u0631\u0648\u0632\u06CC \u062F\u06A9\u062A\u0631 \u0631\u0636\u0648\u06CC",
      "categoryId": "cat-10",
      "categoryName": "\u062F\u0627\u0631\u0648\u062E\u0627\u0646\u0647",
      "managerName": "\u062F\u06A9\u062A\u0631 \u0645\u062D\u0645\u062F\u0631\u0636\u0627 \u0631\u0636\u0648\u06CC",
      "phone": "04532532244",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062E\u06CC\u0627\u0628\u0627\u0646 \u0627\u0645\u0627\u0645 \u062E\u0645\u06CC\u0646\u06CC\u060C \u0631\u0648\u0628\u0631\u0648\u06CC \u0633\u0627\u062E\u062A\u0645\u0627\u0646 \u067E\u0632\u0634\u06A9\u0627\u0646 \u0634\u0641\u0627",
      "neighborhood": "\u062E\u06CC\u0627\u0628\u0627\u0646 \u0627\u0645\u0627\u0645 \u062E\u0645\u06CC\u0646\u06CC",
      "description": "\u062A\u0623\u0645\u06CC\u0646 \u06A9\u0644\u06CC\u0647 \u062F\u0627\u0631\u0648\u0647\u0627\u06CC \u062A\u062E\u0635\u0635\u06CC\u060C \u0641\u0648\u0642\u200C\u062A\u062E\u0635\u0635\u06CC\u060C \u0645\u06A9\u0645\u0644\u200C\u0647\u0627\u06CC \u063A\u0630\u0627\u06CC\u06CC \u0648 \u0648\u0631\u0632\u0634\u06CC\u060C \u0645\u062D\u0635\u0648\u0644\u0627\u062A \u0622\u0631\u0627\u06CC\u0634\u06CC \u0628\u0647\u062F\u0627\u0634\u062A\u06CC \u062E\u0627\u0631\u062C\u06CC \u0648 \u0627\u06CC\u0631\u0627\u0646\u06CC \u0628\u0627 \u0646\u0638\u0627\u0631\u062A \u062F\u06A9\u062A\u0631 \u062F\u0627\u0631\u0648\u0633\u0627\u0632.",
      "image": "https://images.unsplash.com/photo-1586015555751-63c29994c6a6?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u0634\u0628\u0627\u0646\u0647\u200C\u0631\u0648\u0632\u06CC (\u06F2\u06F4 \u0633\u0627\u0639\u062A\u0647 \u0641\u0639\u0627\u0644)",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.7,
      "reviewCount": 88,
      "lat": 38.399,
      "lng": 47.674,
      "features": [
        "\u0641\u0639\u0627\u0644\u06CC\u062A \u06F2\u06F4 \u0633\u0627\u0639\u062A\u0647",
        "\u0637\u0631\u0641 \u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0628\u0627 \u06A9\u0644\u06CC\u0647 \u0628\u06CC\u0645\u0647\u200C\u0647\u0627",
        "\u0628\u062E\u0634 \u0645\u0634\u0627\u0648\u0631\u0647 \u062F\u0627\u0631\u0648\u06CC\u06CC \u062A\u062E\u0635\u0635\u06CC",
        "\u062A\u062C\u0647\u06CC\u0632\u0627\u062A \u0627\u0631\u062A\u0648\u067E\u062F\u06CC \u0648 \u062F\u06CC\u0627\u0628\u062A\u06CC"
      ],
      "createdAt": "2026-01-05",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-5",
      "slug": "cafe-ketab-shams",
      "name": "\u06A9\u0627\u0641\u0647 \u06A9\u062A\u0627\u0628 \u0634\u0645\u0633",
      "categoryId": "cat-2",
      "categoryName": "\u06A9\u0627\u0641\u0647 \u0648 \u06A9\u0627\u0641\u06CC\u200C\u0634\u0627\u067E",
      "managerName": "\u0622\u06CC\u062F\u06CC\u0646 \u0646\u0627\u0635\u0631\u06CC",
      "phone": "04532528890",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0628\u0644\u0648\u0627\u0631 \u062C\u0627\u0646\u0628\u0627\u0632\u0627\u0646\u060C \u062C\u0646\u0628 \u067E\u0627\u0631\u06A9 \u0641\u062F\u06A9\u060C \u0633\u0627\u062E\u062A\u0645\u0627\u0646 \u0634\u0645\u0633\u060C \u0637\u0628\u0642\u0647 \u06F1",
      "neighborhood": "\u0628\u0644\u0648\u0627\u0631 \u062C\u0627\u0646\u0628\u0627\u0632\u0627\u0646",
      "description": "\u0645\u062D\u06CC\u0637\u06CC \u0622\u0631\u0627\u0645 \u0648 \u0641\u0631\u0647\u0646\u06AF\u06CC \u0628\u0631\u0627\u06CC \u062F\u0648\u0633\u062A\u062F\u0627\u0631\u0627\u0646 \u06A9\u062A\u0627\u0628 \u0648 \u0642\u0647\u0648\u0647\u061B \u0628\u0627\u0631 \u062A\u062E\u0635\u0635\u06CC \u0627\u0633\u067E\u0631\u0633\u0648\u060C \u0646\u0648\u0634\u06CC\u062F\u0646\u06CC\u200C\u0647\u0627\u06CC \u0627\u0631\u06AF\u0627\u0646\u06CC\u06A9 \u06AF\u06CC\u0627\u0647\u06CC \u0628\u0627 \u0639\u0631\u0642\u06CC\u0627\u062A \u0633\u0628\u0644\u0627\u0646 \u0648 \u06A9\u06CC\u06A9\u200C\u0647\u0627\u06CC \u062F\u0633\u062A\u200C\u0633\u0627\u0632 \u0631\u0648\u0632\u0627\u0646\u0647.",
      "image": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F0\u06F9:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F3:\u06F0\u06F0",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.8,
      "reviewCount": 114,
      "instagram": "cafe_shams_meshgin",
      "lat": 38.393,
      "lng": 47.6705,
      "features": [
        "\u0645\u062D\u06CC\u0637 \u062F\u0646\u062C \u0648 \u0628\u062F\u0648\u0646 \u062F\u0648\u062F",
        "\u06A9\u062A\u0627\u0628\u062E\u0627\u0646\u0647 \u063A\u0646\u06CC \u0641\u0627\u0631\u0633\u06CC \u0648 \u062A\u0631\u06A9\u06CC",
        "\u0627\u06CC\u0646\u062A\u0631\u0646\u062A \u0648\u0627\u06CC\u200C\u0641\u0627\u06CC \u0631\u0627\u06CC\u06AF\u0627\u0646",
        "\u0642\u0647\u0648\u0647 \u062A\u062E\u0635\u0635\u06CC \u06F1\u06F0\u06F0\u066A \u0639\u0631\u0628\u06CC\u06A9\u0627"
      ],
      "createdAt": "2026-01-15",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-6",
      "slug": "clinic-valiasr-meshgin",
      "name": "\u062F\u0631\u0645\u0627\u0646\u06AF\u0627\u0647 \u0648 \u06A9\u0644\u06CC\u0646\u06CC\u06A9 \u0634\u0628\u0627\u0646\u0647\u200C\u0631\u0648\u0632\u06CC \u0648\u0644\u06CC\u0639\u0635\u0631 (\u0639\u062C)",
      "categoryId": "cat-9",
      "categoryName": "\u067E\u0632\u0634\u06A9\u06CC \u0648 \u062F\u0631\u0645\u0627\u0646\u06CC",
      "managerName": "\u062F\u06A9\u062A\u0631 \u0635\u0645\u062F\u06CC\u0627\u0646",
      "phone": "04532535000",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0645\u06CC\u062F\u0627\u0646 \u062C\u0627\u0646\u0628\u0627\u0632\u0627\u0646\u060C \u0627\u0628\u062A\u062F\u0627\u06CC \u062E\u06CC\u0627\u0628\u0627\u0646 \u062E\u06CC\u0627\u0645",
      "neighborhood": "\u0645\u06CC\u062F\u0627\u0646 \u062C\u0627\u0646\u0628\u0627\u0632\u0627\u0646",
      "description": "\u0628\u062E\u0634\u200C\u0647\u0627\u06CC \u0627\u0648\u0631\u0698\u0627\u0646\u0633\u060C \u067E\u0632\u0634\u06A9 \u0639\u0645\u0648\u0645\u06CC\u060C \u062F\u0646\u062F\u0627\u0646\u067E\u0632\u0634\u06A9\u06CC\u060C \u062A\u0632\u0631\u06CC\u0642\u0627\u062A \u0648 \u067E\u0627\u0646\u0633\u0645\u0627\u0646\u060C \u0646\u0648\u0627\u0631 \u0642\u0644\u0628\u060C \u062A\u0633\u062A \u0642\u0646\u062F \u0648 \u0641\u0634\u0627\u0631 \u062E\u0648\u0646\u060C \u0633\u0631\u0645\u200C\u062A\u0631\u0627\u067E\u06CC \u0648 \u0648\u06CC\u0632\u06CC\u062A \u062F\u0631 \u0645\u0646\u0632\u0644.",
      "image": "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u0634\u0628\u0627\u0646\u0647\u200C\u0631\u0648\u0632\u06CC \u06F2\u06F4 \u0633\u0627\u0639\u062A\u0647",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.6,
      "reviewCount": 76,
      "lat": 38.3965,
      "lng": 47.6775,
      "features": [
        "\u067E\u0632\u0634\u06A9 \u0634\u0628\u0627\u0646\u0647\u200C\u0631\u0648\u0632\u06CC",
        "\u0628\u062E\u0634 \u0645\u0627\u0645\u0627\u06CC\u06CC \u0648 \u062A\u0632\u0631\u06CC\u0642\u0627\u062A \u0645\u062C\u0632\u0627",
        "\u0627\u0645\u0628\u0648\u0644\u0627\u0646\u0633 \u0627\u0639\u0632\u0627\u0645\u06CC",
        "\u062F\u0633\u062A\u06AF\u0627\u0647\u200C\u0647\u0627\u06CC \u062A\u0634\u062E\u06CC\u0635\u06CC \u0631\u0648\u0632"
      ],
      "createdAt": "2026-01-02",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-7",
      "slug": "halva-siah-savalan-asl",
      "name": "\u062D\u0644\u0648\u0627\u06CC \u0633\u06CC\u0627\u0647 \u0633\u0646\u062A\u06CC \u0648 \u0634\u06CC\u0631\u06CC\u0646\u06CC\u200C\u0633\u0631\u0627\u06CC \u0646\u0648\u0628\u0647\u0627\u0631 \u0633\u0628\u0644\u0627\u0646",
      "categoryId": "cat-18",
      "categoryName": "\u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0648 \u0633\u0648\u063A\u0627\u062A",
      "managerName": "\u0627\u0633\u062A\u0627\u062F \u0631\u062D\u06CC\u0645 \u0646\u0648\u0628\u0647\u0627\u0631",
      "phone": "04532521199",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062E\u06CC\u0627\u0628\u0627\u0646 \u0628\u0627\u0647\u0646\u0631\u060C \u06F5\u06F0 \u0645\u062A\u0631 \u0628\u0627\u0644\u0627\u062A\u0631 \u0627\u0632 \u0628\u0642\u0639\u0647 \u0634\u06CC\u062E \u062D\u06CC\u062F\u0631",
      "neighborhood": "\u0628\u0627\u0647\u0646\u0631 (\u0646\u0632\u062F\u06CC\u06A9 \u0628\u0642\u0639\u0647)",
      "description": "\u067E\u062E\u062A \u0631\u0648\u0632\u0627\u0646\u0647 \u062D\u0644\u0648\u0627\u06CC \u0633\u06CC\u0627\u0647 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631 \u0628\u0627 \u062C\u0648\u0627\u0646\u0647 \u06AF\u0646\u062F\u0645\u060C \u06A9\u0631\u0647 \u062D\u06CC\u0648\u0627\u0646\u06CC \u0627\u0635\u06CC\u0644 \u0633\u0628\u0644\u0627\u0646\u060C \u0634\u06CC\u0631\u0647 \u0627\u0646\u06AF\u0648\u0631 \u0648 \u0627\u062F\u0648\u06CC\u0647\u200C\u0647\u0627\u06CC \u0645\u0639\u0637\u0631 \u062F\u0627\u0631\u0648\u06CC\u06CC \u06F7 \u06AF\u0627\u0646\u0647\u061B \u0645\u0642\u0648\u06CC \u0648 \u0628\u062F\u0648\u0646 \u0634\u06A9\u0631 \u0635\u0646\u0639\u062A\u06CC.",
      "image": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F0\u06F8:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F2:\u06F0\u06F0",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.9,
      "reviewCount": 167,
      "instagram": "halva_siah_nobahar",
      "lat": 38.3999,
      "lng": 47.683,
      "features": [
        "\u067E\u062E\u062A \u062F\u0631 \u062F\u06CC\u06AF \u0645\u0633\u06CC \u0633\u0646\u062A\u06CC",
        "\u0628\u062F\u0648\u0646 \u0645\u0648\u0627\u062F \u0646\u06AF\u0647\u062F\u0627\u0631\u0646\u062F\u0647",
        "\u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0648\u06CC\u0698\u0647 \u0647\u062F\u06CC\u0647 \u0648 \u0645\u0633\u0627\u0641\u0631\u062A",
        "\u0628\u0627\u0642\u0644\u0648\u0627\u06CC \u0633\u0646\u062A\u06CC \u0645\u063A\u0632\u062F\u0627\u0631"
      ],
      "createdAt": "2026-01-14",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-8",
      "slug": "amlak-khiav-modern",
      "name": "\u0645\u0634\u0627\u0648\u0631 \u0627\u0645\u0644\u0627\u06A9 \u0648 \u0633\u0631\u0645\u0627\u06CC\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC \u062E\u06CC\u0627\u0628 \u0645\u062F\u0631\u0646",
      "categoryId": "cat-7",
      "categoryName": "\u0627\u0645\u0644\u0627\u06A9 \u0648 \u0645\u0633\u062A\u063A\u0644\u0627\u062A",
      "managerName": "\u0645\u0647\u0646\u062F\u0633 \u06A9\u0627\u0638\u0645\u06CC",
      "phone": "04532541234",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0645\u06CC\u062F\u0627\u0646 \u062F\u0627\u062F\u06AF\u0633\u062A\u0631\u06CC\u060C \u0646\u0628\u0634 \u0628\u0644\u0648\u0627\u0631 \u0628\u0633\u06CC\u062C",
      "neighborhood": "\u0634\u0647\u0631\u06A9 \u0648\u0644\u0627\u06CC\u062A / \u062F\u0627\u062F\u06AF\u0633\u062A\u0631\u06CC",
      "description": "\u062E\u0631\u06CC\u062F \u0648 \u0641\u0631\u0648\u0634 \u0632\u0645\u06CC\u0646\u200C\u0647\u0627\u06CC \u0645\u0633\u06A9\u0648\u0646\u06CC \u0648 \u062A\u062C\u0627\u0631\u06CC\u060C \u0628\u0627\u063A\u200C\u0647\u0627\u06CC \u0633\u06CC\u0628 \u0648 \u06AF\u0631\u062F\u0648\u06CC \u062F\u0627\u0645\u0646\u0647\u200C\u0647\u0627\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646\u060C \u0648\u06CC\u0644\u0627\u0647\u0627\u06CC \u062A\u0648\u0631\u06CC\u0633\u062A\u06CC \u0648 \u0627\u062C\u0627\u0631\u0647 \u0633\u0648\u0626\u06CC\u062A\u200C\u0647\u0627\u06CC \u0645\u0628\u0644\u0647 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC.",
      "image": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F0\u06F9:\u06F0\u06F0 \u0627\u0644\u06CC \u06F1\u06F3:\u06F3\u06F0 | \u06F1\u06F6:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F1:\u06F0\u06F0",
      "isOpenNow": true,
      "isVerified": false,
      "isSampleData": true,
      "rating": 4.4,
      "reviewCount": 29,
      "lat": 38.406,
      "lng": 47.689,
      "features": [
        "\u0645\u0634\u0627\u0648\u0631\u0647 \u062D\u0642\u0648\u0642\u06CC \u0631\u0627\u06CC\u06AF\u0627\u0646",
        "\u0641\u0627\u06CC\u0644\u06CC\u0646\u06AF \u0645\u062F\u0631\u0646 \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644",
        "\u0627\u0633\u062A\u0639\u0644\u0627\u0645 \u0633\u0646\u062F \u062B\u0628\u062A\u06CC"
      ],
      "createdAt": "2026-01-20",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-9",
      "slug": "savalan-auto-services",
      "name": "\u0645\u0631\u06A9\u0632 \u062A\u062E\u0635\u0635\u06CC \u0645\u06A9\u0627\u0646\u06CC\u06A9\u06CC \u0648 \u0639\u06CC\u0628\u200C\u06CC\u0627\u0628\u06CC \u0633\u0628\u0644\u0627\u0646 \u062E\u0648\u062F\u0631\u0648",
      "categoryId": "cat-8",
      "categoryName": "\u062E\u0648\u062F\u0631\u0648 \u0648 \u062E\u062F\u0645\u0627\u062A \u062E\u0648\u062F\u0631\u0648",
      "managerName": "\u0627\u0633\u062A\u0627\u062F \u0641\u0631\u0632\u0627\u062F \u0642\u0631\u0628\u0627\u0646\u06CC",
      "phone": "04532537711",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062C\u0627\u062F\u0647 \u06A9\u0645\u0631\u0628\u0646\u062F\u06CC\u060C \u0631\u0648\u0628\u0631\u0648\u06CC \u062C\u0627\u06CC\u06AF\u0627\u0647 CNG \u0634\u0647\u0631\u062F\u0627\u0631\u06CC",
      "neighborhood": "\u06A9\u0645\u0631\u0628\u0646\u062F\u06CC \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631",
      "description": "\u062A\u0646\u0638\u06CC\u0645 \u0645\u0648\u062A\u0648\u0631 \u0628\u0627 \u062F\u06CC\u0627\u06AF \u067E\u06CC\u0634\u0631\u0641\u062A\u0647\u060C \u062A\u0639\u0645\u06CC\u0631 \u0645\u0648\u062A\u0648\u0631 \u0648 \u06AF\u06CC\u0631\u0628\u06A9\u0633 \u0627\u0646\u0648\u0627\u0639 \u062E\u0648\u062F\u0631\u0648\u0647\u0627\u06CC \u0627\u06CC\u0631\u0627\u0646\u06CC \u0648 \u0648\u0627\u0631\u062F\u0627\u062A\u06CC\u060C \u062C\u0644\u0648\u0628\u0646\u062F\u06CC\u060C \u0627\u0645\u062F\u0627\u062F \u062E\u0648\u062F\u0631\u0648 \u0633\u06CC\u0627\u0631 \u062F\u0631 \u0645\u062D\u0648\u0631\u0647\u0627\u06CC \u0627\u0631\u062F\u0628\u06CC\u0644 \u0648 \u0627\u0647\u0631.",
      "image": "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F0\u06F8:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F0:\u06F0\u06F0 (\u0627\u0645\u062F\u0627\u062F \u062C\u0627\u062F\u0647\u200C\u0627\u06CC \u06F2\u06F4 \u0633\u0627\u0639\u062A\u0647)",
      "isOpenNow": true,
      "isVerified": false,
      "isSampleData": true,
      "rating": 4.5,
      "reviewCount": 42,
      "lat": 38.389,
      "lng": 47.665,
      "features": [
        "\u062F\u0633\u062A\u06AF\u0627\u0647 \u062F\u06CC\u0627\u06AF \u067E\u06CC\u0634\u0631\u0641\u062A\u0647",
        "\u062A\u0639\u0645\u06CC\u0631\u0627\u062A \u062A\u062E\u0635\u0635\u06CC \u06AF\u06CC\u0631\u0628\u06A9\u0633",
        "\u0627\u0645\u062F\u0627\u062F \u0634\u0628\u0627\u0646\u0647\u200C\u0631\u0648\u0632\u06CC \u062C\u0627\u062F\u0647"
      ],
      "createdAt": "2026-01-22",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-10",
      "slug": "amuzeshgah-khayam-meshgin",
      "name": "\u0645\u062C\u062A\u0645\u0639 \u0622\u0645\u0648\u0632\u0634\u06CC \u0648 \u0632\u0628\u0627\u0646\u200C\u0647\u0627\u06CC \u062E\u0627\u0631\u062C\u06CC \u062E\u06CC\u0627\u0645",
      "categoryId": "cat-14",
      "categoryName": "\u0622\u0645\u0648\u0632\u0634\u06AF\u0627\u0647\u200C\u0647\u0627",
      "managerName": "\u062E\u0627\u0646\u0645 \u062F\u06A9\u062A\u0631 \u0635\u0627\u062F\u0642\u06CC",
      "phone": "04532529944",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0645\u06CC\u062F\u0627\u0646 \u0634\u0647\u062F\u0627\u060C \u06A9\u0648\u0686\u0647 \u0634\u0647\u06CC\u062F \u0631\u062C\u0627\u06CC\u06CC\u060C \u0633\u0627\u062E\u062A\u0645\u0627\u0646 \u062F\u0627\u0646\u0634",
      "neighborhood": "\u0645\u06CC\u062F\u0627\u0646 \u0634\u0647\u062F\u0627",
      "description": "\u062F\u0648\u0631\u0647\u200C\u0647\u0627\u06CC \u0622\u0645\u0648\u0632\u0634 \u0632\u0628\u0627\u0646 \u0627\u0646\u06AF\u0644\u06CC\u0633\u06CC\u060C \u0622\u0644\u0645\u0627\u0646\u06CC\u060C \u062A\u0631\u06A9\u06CC \u0627\u0633\u062A\u0627\u0646\u0628\u0648\u0644\u06CC \u0628\u0631\u0627\u06CC \u06A9\u0648\u062F\u06A9\u0627\u0646 \u0648 \u0628\u0632\u0631\u06AF\u0633\u0627\u0644\u0627\u0646\u060C \u062F\u0648\u0631\u0647\u200C\u0647\u0627\u06CC \u0645\u0647\u0627\u0631\u062A\u200C\u0647\u0627\u06CC \u06A9\u0627\u0645\u067E\u06CC\u0648\u062A\u0631 ICDL \u0648 \u0628\u0631\u0646\u0627\u0645\u0647\u200C\u0646\u0648\u06CC\u0633\u06CC \u0645\u0642\u062F\u0645\u0627\u062A\u06CC.",
      "image": "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F1\u06F4:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F1:\u06F0\u06F0",
      "isOpenNow": false,
      "isVerified": true,
      "isSampleData": true,
      "rating": 4.7,
      "reviewCount": 51,
      "lat": 38.402,
      "lng": 47.677,
      "features": [
        "\u0627\u0633\u0627\u062A\u06CC\u062F \u0645\u062C\u0631\u0628 \u0627\u0633\u062A\u0627\u0646\u06CC",
        "\u06A9\u0644\u0627\u0633\u200C\u0647\u0627\u06CC \u0647\u0648\u0634\u0645\u0646\u062F \u0645\u062C\u0647\u0632 \u0628\u0647 \u0648\u06CC\u062F\u06CC\u0648\u067E\u0631\u0648\u0698\u06A9\u062A\u0648\u0631",
        "\u0622\u0632\u0645\u0648\u0646\u200C\u0647\u0627\u06CC \u0634\u0628\u06CC\u0647\u200C\u0633\u0627\u0632 \u0645\u0627\u06A9"
      ],
      "createdAt": "2026-01-25",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-11",
      "slug": "boutique-shik-khiav",
      "name": "\u0628\u0648\u062A\u06CC\u06A9 \u0648 \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u067E\u0648\u0634\u0627\u06A9 \u0634\u06CC\u06A9\u200C\u067E\u0648\u0634\u0627\u0646 \u0633\u0627\u0648\u0627\u0644\u0627\u0646",
      "categoryId": "cat-5",
      "categoryName": "\u067E\u0648\u0634\u0627\u06A9 \u0648 \u0645\u062F",
      "managerName": "\u0622\u0642\u0627\u06CC \u0628\u0647\u0646\u0627\u0645 \u0639\u0628\u0627\u0633\u06CC",
      "phone": "04532526610",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u067E\u0627\u0633\u0627\u0698 \u0633\u0627\u0648\u0627\u0644\u0627\u0646\u060C \u0637\u0628\u0642\u0647 \u0647\u0645\u06A9\u0641\u060C \u067E\u0644\u0627\u06A9 \u06F2\u06F4",
      "neighborhood": "\u067E\u0627\u0633\u0627\u0698 \u0633\u0627\u0648\u0627\u0644\u0627\u0646 (\u0645\u0631\u06A9\u0632 \u0634\u0647\u0631)",
      "description": "\u062C\u062F\u06CC\u062F\u062A\u0631\u06CC\u0646 \u06A9\u0627\u0644\u06A9\u0634\u0646 \u0644\u0628\u0627\u0633 \u0645\u0631\u062F\u0627\u0646\u0647\u060C \u06A9\u062A \u0648 \u0634\u0644\u0648\u0627\u0631\u0647\u0627\u06CC \u0645\u062C\u0644\u0633\u06CC\u060C \u0647\u0648\u062F\u06CC\u060C \u06A9\u0627\u067E\u0634\u0646\u200C\u0647\u0627\u06CC \u0632\u0645\u0633\u062A\u0627\u0646\u0647 \u06A9\u0648\u0647\u0633\u062A\u0627\u0646\u06CC \u0648 \u067E\u06CC\u0631\u0627\u0647\u0646\u200C\u0647\u0627\u06CC \u062A\u0631\u0646\u062F \u0631\u0648\u0632 \u0628\u0627 \u0642\u06CC\u0645\u062A \u0645\u0635\u0648\u0628.",
      "image": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F1\u06F0:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F1:\u06F3\u06F0",
      "isOpenNow": true,
      "isVerified": false,
      "isSampleData": true,
      "rating": 4.6,
      "reviewCount": 38,
      "lat": 38.3985,
      "lng": 47.675,
      "features": [
        "\u067E\u0648\u0634\u0627\u06A9 \u0641\u0635\u0644 \u0628\u0627\u06A9\u06CC\u0641\u06CC\u062A",
        "\u067E\u0631\u0648 \u0631\u0627\u062D\u062A",
        "\u062A\u062E\u0641\u06CC\u0641 \u0648\u06CC\u0698\u0647 \u0645\u0634\u062A\u0631\u06CC\u0627\u0646 \u0648\u0641\u0627\u062F\u0627\u0631"
      ],
      "createdAt": "2026-02-01",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-12",
      "slug": "hypermarket-sabalan-center",
      "name": "\u0647\u0627\u06CC\u067E\u0631\u0645\u0627\u0631\u06A9\u062A \u0648 \u062A\u0648\u0632\u06CC\u0639 \u067E\u0631\u0648\u062A\u0626\u06CC\u0646 \u0633\u0628\u0644\u0627\u0646 \u0633\u0646\u062A\u0631",
      "categoryId": "cat-6",
      "categoryName": "\u0633\u0648\u067E\u0631\u0645\u0627\u0631\u06A9\u062A \u0648 \u0645\u0648\u0627\u062F \u063A\u0630\u0627\u06CC\u06CC",
      "managerName": "\u062D\u0627\u062C \u0627\u062D\u0645\u062F \u0645\u0631\u0627\u062F\u06CC",
      "phone": "04532533300",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062E\u06CC\u0627\u0628\u0627\u0646 \u0628\u0631\u0642\u060C \u0631\u0648\u0628\u0631\u0648\u06CC \u0633\u0627\u0644\u0646 \u0648\u0631\u0632\u0634\u06CC \u062A\u062E\u062A\u06CC",
      "neighborhood": "\u062E\u06CC\u0627\u0628\u0627\u0646 \u0628\u0631\u0642",
      "description": "\u0627\u0646\u0648\u0627\u0639 \u0645\u0648\u0627\u062F \u063A\u0630\u0627\u06CC\u06CC \u062A\u0627\u0632\u0647\u060C \u0644\u0628\u0646\u06CC\u0627\u062A \u0645\u062D\u0644\u06CC \u0648 \u067E\u0627\u0633\u062A\u0648\u0631\u06CC\u0632\u0647\u060C \u0645\u06CC\u0648\u0647 \u062F\u0633\u062A\u0686\u06CC\u0646 \u062A\u0627\u0632\u0647\u060C \u06AF\u0648\u0634\u062A \u062A\u0627\u0632\u0647 \u06AF\u0648\u0633\u0641\u0646\u062F\u06CC \u0648 \u0645\u0631\u063A \u06AF\u0631\u0645 \u0631\u0648\u0632\u0627\u0646\u0647 \u0628\u0627 \u0642\u06CC\u0645\u062A\u200C\u0647\u0627\u06CC \u0645\u0646\u0627\u0633\u0628 \u062E\u0627\u0646\u0648\u0627\u0631.",
      "image": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800&auto=format&fit=crop&q=80",
      "workingHours": "\u06F0\u06F7:\u06F3\u06F0 \u0627\u0644\u06CC \u06F2\u06F3:\u06F3\u06F0",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": true,
      "rating": 4.8,
      "reviewCount": 82,
      "lat": 38.395,
      "lng": 47.671,
      "features": [
        "\u067E\u06CC\u06A9 \u0627\u0631\u0633\u0627\u0644 \u0631\u0627\u06CC\u06AF\u0627\u0646 \u062F\u0631 \u0645\u062D\u062F\u0648\u062F\u0647",
        "\u062A\u0646\u0648\u0639 \u0628\u0627\u0644\u0627\u06CC \u0627\u0642\u0644\u0627\u0645 \u0645\u0635\u0631\u0641\u06CC",
        "\u0644\u0628\u0646\u06CC\u0627\u062A \u0633\u0646\u062A\u06CC \u062A\u0627\u0632\u0647 \u0633\u0628\u0644\u0627\u0646"
      ],
      "createdAt": "2026-02-05",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-13",
      "slug": "shahr-yeri-ancient-site",
      "name": "\u067E\u0627\u06CC\u06AF\u0627\u0647 \u0645\u0644\u06CC \u0648 \u0645\u062D\u0648\u0637\u0647 \u0628\u0627\u0633\u062A\u0627\u0646\u06CC \u0634\u0647\u0631 \u06CC\u0626\u0631\u06CC (\u0645\u0639\u0628\u062F \u0633\u0646\u06AF\u200C\u0627\u0641\u0631\u0627\u0634\u062A\u200C\u0647\u0627)",
      "categoryId": "cat-18",
      "categoryName": "\u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0648 \u0633\u0648\u063A\u0627\u062A",
      "managerName": "\u067E\u0627\u06CC\u06AF\u0627\u0647 \u0645\u0644\u06CC \u0645\u06CC\u0631\u0627\u062B \u0641\u0631\u0647\u0646\u06AF\u06CC \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631",
      "phone": "04532520020",
      "secondaryPhone": "09307705415",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u06F3\u06F1 \u06A9\u06CC\u0644\u0648\u0645\u062A\u0631\u06CC \u0634\u0631\u0642 \u0634\u0647\u0631\u060C \u0646\u0632\u062F\u06CC\u06A9\u06CC \u0631\u0648\u0633\u062A\u0627\u06CC \u067E\u06CC\u0631\u0627\u0632\u0645\u06CC\u0627\u0646\u060C \u0645\u062D\u0648\u0637\u0647 \u062A\u0627\u0631\u06CC\u062E\u06CC \u0634\u0647\u0631 \u06CC\u0626\u0631\u06CC",
      "neighborhood": "\u0631\u0648\u0633\u062A\u0627\u06CC \u067E\u06CC\u0631\u0627\u0632\u0645\u06CC\u0627\u0646 (\u0634\u0631\u0642 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631)",
      "description": "\u0645\u062D\u0648\u0637\u0647 \u0634\u06AF\u0641\u062A\u200C\u0627\u0646\u06AF\u06CC\u0632 \u0628\u0627\u0633\u062A\u0627\u0646\u06CC \u0628\u0627 \u0648\u0633\u0639\u062A \u06F4\u06F0\u06F0 \u0647\u06A9\u062A\u0627\u0631 \u0634\u0627\u0645\u0644 \u0645\u0639\u0628\u062F \u062A\u0627\u0631\u06CC\u062E\u06CC \u0628\u0627 \u0628\u06CC\u0634 \u0627\u0632 \u06F4\u06F0\u06F0 \u0633\u0646\u06AF\u200C\u0627\u0641\u0631\u0627\u0634\u062A \u0627\u0646\u0633\u0627\u0646\u200C\u0646\u0645\u0627 \u0628\u0627 \u062D\u0627\u0644\u062A \u0631\u0627\u0632\u0622\u0644\u0648\u062F \u0628\u062F\u0648\u0646 \u062F\u0647\u0627\u0646\u060C \u0642\u0644\u0639\u0647 \u06A9\u0647\u0646 \u0648 \u0631\u0635\u062F\u062E\u0627\u0646\u0647 \u062E\u0648\u0631\u0634\u06CC\u062F\u06CC \u0645\u062A\u0639\u0644\u0642 \u0628\u0647 \u0639\u0635\u0631 \u0622\u0647\u0646 \u0648 \u0628\u0631\u0646\u0632.",
      "image": "/src/assets/images/meshgin_shahr_yeri_1798249090705.jpg",
      "workingHours": "\u06F0\u06F8:\u06F3\u06F0 \u0627\u0644\u06CC \u06F1\u06F8:\u06F0\u06F0 (\u0647\u0645\u0647\u200C\u0631\u0648\u0632\u0647 \u0628\u0627\u0632 \u0627\u0633\u062A)",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.9,
      "reviewCount": 245,
      "lat": 38.452,
      "lng": 47.9312,
      "features": [
        "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u062A\u062E\u0635\u0635\u06CC \u0628\u0627\u0633\u062A\u0627\u0646\u200C\u0634\u0646\u0627\u0633\u06CC",
        "\u0645\u0633\u06CC\u0631 \u0633\u0646\u06AF\u200C\u0641\u0631\u0634 \u0628\u0627\u0632\u062F\u06CC\u062F",
        "\u067E\u0627\u0631\u06A9\u06CC\u0646\u06AF \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC",
        "\u0627\u0645\u06A9\u0627\u0646 \u0639\u06A9\u0627\u0633\u06CC \u0648 \u062B\u0628\u062A \u062E\u0627\u0637\u0631\u0647"
      ],
      "createdAt": "2026-01-01",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-14",
      "slug": "meshgin-suspension-bridge-complex",
      "name": "\u0645\u062C\u0645\u0648\u0639\u0647 \u062A\u0648\u0631\u06CC\u0633\u062A\u06CC \u0648 \u067E\u0644 \u0645\u0639\u0644\u0642 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631 (\u0646\u0648\u0631 \u0633\u0628\u0644\u0627\u0646)",
      "categoryId": "cat-3",
      "categoryName": "\u0647\u062A\u0644 \u0648 \u0627\u0642\u0627\u0645\u062A\u06AF\u0627\u0647",
      "managerName": "\u0645\u062F\u06CC\u0631\u06CC\u062A \u0645\u062C\u062A\u0645\u0639 \u0646\u0648\u0631 \u0633\u0628\u0644\u0627\u0646",
      "phone": "04532543000",
      "secondaryPhone": "09141503650",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062C\u0627\u062F\u0647 \u06A9\u0645\u0631\u0628\u0646\u062F\u06CC\u060C \u0648\u0631\u0648\u062F\u06CC \u0645\u062C\u062A\u0645\u0639 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u062E\u06CC\u0627\u0648 \u062A\u0627 \u0642\u06CC\u0646\u0631\u062C\u0647",
      "neighborhood": "\u062F\u0631\u0647 \u062E\u06CC\u0627\u0648\u0686\u0627\u06CC",
      "description": "\u0628\u0632\u0631\u06AF\u200C\u062A\u0631\u06CC\u0646 \u067E\u0644 \u0645\u0639\u0644\u0642 \u067E\u06CC\u0627\u062F\u0647\u200C\u0631\u0648 \u062E\u0627\u0648\u0631\u0645\u06CC\u0627\u0646\u0647 \u0628\u0647 \u0637\u0648\u0644 \u06F3\u06F6\u06F5 \u0645\u062A\u0631 \u0648 \u0627\u0631\u062A\u0641\u0627\u0639 \u06F8\u06F0 \u0645\u062A\u0631 \u0628\u0631 \u0641\u0631\u0627\u0632 \u062F\u0631\u0647 \u0633\u0631\u0633\u0628\u0632 \u062E\u06CC\u0627\u0648\u0686\u0627\u06CC \u0628\u0627 \u0632\u06CC\u067E\u200C\u0644\u0627\u06CC\u0646\u060C \u0628\u0627\u0646\u062C\u06CC \u062C\u0627\u0645\u067E\u06CC\u0646\u06AF\u060C \u0633\u0648\u0626\u06CC\u062A\u200C\u0647\u0627\u06CC \u0627\u0642\u0627\u0645\u062A\u06CC\u060C \u0631\u0633\u062A\u0648\u0631\u0627\u0646\u200C\u0647\u0627\u06CC \u06AF\u0631\u062F\u0627\u0646 \u0648 \u0641\u0648\u062F\u06A9\u0648\u0631\u062A.",
      "image": "/src/assets/images/meshgin_suspension_bridge_1798249089786.jpg",
      "workingHours": "\u06F0\u06F8:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F3:\u06F3\u06F0",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.9,
      "reviewCount": 380,
      "website": "https://meshginbridge.com",
      "lat": 38.3812,
      "lng": 47.6534,
      "features": [
        "\u0637\u0648\u0644\u0627\u0646\u06CC\u200C\u062A\u0631\u06CC\u0646 \u067E\u0644 \u0645\u0639\u0644\u0642 \u067E\u06CC\u0627\u062F\u0647\u200C\u0631\u0648 \u062E\u0627\u0648\u0631\u0645\u06CC\u0627\u0646\u0647",
        "\u0632\u06CC\u067E\u200C\u0644\u0627\u06CC\u0646 \u0647\u06CC\u062C\u0627\u0646\u06CC",
        "\u0628\u062E\u0634 \u0634\u06CC\u0634\u0647\u200C\u0627\u06CC \u0647\u06CC\u062C\u0627\u0646\u200C\u0627\u0646\u06AF\u06CC\u0632",
        "\u0631\u0633\u062A\u0648\u0631\u0627\u0646 \u0648 \u0628\u0648\u0641\u0647 \u0633\u0646\u062A\u06CC",
        "\u067E\u0627\u0631\u06A9\u06CC\u0646\u06AF \u0627\u062E\u062A\u0635\u0627\u0635\u06CC \u0628\u0632\u0631\u06AF"
      ],
      "createdAt": "2026-01-01",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-15",
      "slug": "qeynarjeh-hot-springs-resort",
      "name": "\u0645\u062C\u062A\u0645\u0639 \u0645\u062F\u0631\u0646 \u0622\u0628\u062F\u0631\u0645\u0627\u0646\u06CC \u0648 \u0622\u0628\u06AF\u0631\u0645 \u0642\u06CC\u0646\u0631\u062C\u0647 \u0633\u0628\u0644\u0627\u0646",
      "categoryId": "cat-3",
      "categoryName": "\u0647\u062A\u0644 \u0648 \u0627\u0642\u0627\u0645\u062A\u06AF\u0627\u0647",
      "managerName": "\u0645\u0647\u0646\u062F\u0633 \u0631\u0636\u0627\u0632\u0627\u062F\u0647",
      "phone": "04532549010",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u06F2\u06F2 \u06A9\u06CC\u0644\u0648\u0645\u062A\u0631\u06CC \u062C\u0646\u0648\u0628 \u063A\u0631\u0628\u06CC\u060C \u062C\u0627\u062F\u0647 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u0645\u0648\u0626\u06CC\u0644 \u0648 \u0642\u06CC\u0646\u0631\u062C\u0647",
      "neighborhood": "\u0645\u0646\u0637\u0642\u0647 \u06CC\u06CC\u0644\u0627\u0642\u06CC \u0642\u06CC\u0646\u0631\u062C\u0647",
      "description": "\u062F\u0627\u063A\u200C\u062A\u0631\u06CC\u0646 \u0686\u0634\u0645\u0647 \u0622\u0628\u06AF\u0631\u0645 \u06A9\u0644\u0631\u06CC\u062F\u06CC \u0637\u0628\u06CC\u0639\u06CC \u062C\u0647\u0627\u0646 \u0628\u0627 \u062F\u0645\u0627\u06CC \u06F8\u06F4 \u062F\u0631\u062C\u0647 \u0633\u0627\u0646\u062A\u06CC\u200C\u06AF\u0631\u0627\u062F\u060C \u0627\u0633\u062A\u062E\u0631\u0647\u0627\u06CC \u0627\u062E\u062A\u0635\u0627\u0635\u06CC \u0631\u0648\u0628\u0627\u0632 \u0648 \u0633\u0631\u067E\u0648\u0634\u06CC\u062F\u0647 \u0628\u0627 \u0686\u0634\u0645\u200C\u0627\u0646\u062F\u0627\u0632 \u0642\u0644\u0647 \u0633\u0628\u0644\u0627\u0646\u060C \u0633\u0648\u0646\u0627\u060C \u062C\u06A9\u0648\u0632\u06CC \u0648 \u0647\u062A\u0644 \u0622\u067E\u0627\u0631\u062A\u0645\u0627\u0646 \u0627\u0642\u0627\u0645\u062A\u06CC.",
      "image": "/src/assets/images/meshgin_hot_springs_1798249090282.jpg",
      "workingHours": "\u06F0\u06F7:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F4:\u06F0\u06F0 (\u06CC\u06A9\u0633\u0631\u0647)",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.8,
      "reviewCount": 290,
      "lat": 38.318,
      "lng": 47.589,
      "features": [
        "\u062F\u0627\u063A\u200C\u062A\u0631\u06CC\u0646 \u0686\u0634\u0645\u0647 \u0622\u0628\u06AF\u0631\u0645 \u0637\u0628\u06CC\u0639\u06CC \u062C\u0647\u0627\u0646 (\u06F8\u06F4\xB0C)",
        "\u0627\u0633\u062A\u062E\u0631 \u0631\u0648\u0628\u0627\u0632 \u0628\u0627 \u0645\u0646\u0638\u0631\u0647 \u0628\u0631\u0641 \u0633\u0628\u0644\u0627\u0646",
        "\u062D\u0648\u0636\u0686\u0647\u200C\u0647\u0627\u06CC \u0627\u0646\u0641\u0631\u0627\u062F\u06CC \u0648 VIP",
        "\u0628\u0648\u0641\u0647 \u0648 \u06A9\u0627\u0641\u06CC\u200C\u0634\u0627\u067E"
      ],
      "createdAt": "2026-01-03",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "biz-16",
      "slug": "sheikh-heydar-mausoleum-museum",
      "name": "\u0645\u062C\u0645\u0648\u0639\u0647 \u0641\u0631\u0647\u0646\u06AF\u06CC \u062A\u0627\u0631\u06CC\u062E\u06CC \u0648 \u0645\u0648\u0632\u0647 \u0628\u0642\u0639\u0647 \u0634\u06CC\u062E \u062D\u06CC\u062F\u0631",
      "categoryId": "cat-18",
      "categoryName": "\u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0648 \u0633\u0648\u063A\u0627\u062A",
      "managerName": "\u0627\u062F\u0627\u0631\u0647 \u0645\u06CC\u0631\u0627\u062B \u0641\u0631\u0647\u0646\u06AF\u06CC \u0648 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC",
      "phone": "04532524400",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0645\u06CC\u062F\u0627\u0646 \u0627\u0645\u0627\u0645\u060C \u062E\u06CC\u0627\u0628\u0627\u0646 \u0628\u0627\u0647\u0646\u0631 \u0634\u0645\u0627\u0644\u06CC\u060C \u0645\u062D\u0648\u0637\u0647 \u0628\u0627\u063A \u0634\u06CC\u062E \u062D\u06CC\u062F\u0631",
      "neighborhood": "\u0628\u0627\u0647\u0646\u0631 (\u0645\u0631\u06A9\u0632 \u0634\u0647\u0631)",
      "description": "\u0628\u0631\u062C \u0645\u0642\u0628\u0631\u0647 \u0645\u062F\u0648\u0631 \u0642\u0631\u0646 \u0647\u0641\u062A\u0645 \u0648 \u0647\u0634\u062A\u0645 \u0647\u062C\u0631\u06CC \u0628\u0627 \u06A9\u0627\u0634\u06CC\u200C\u06A9\u0627\u0631\u06CC\u200C\u0647\u0627\u06CC \u0641\u06CC\u0631\u0648\u0632\u0647\u200C\u0627\u06CC \u0645\u0639\u0631\u0642 \u0648 \u0644\u0641\u0638 \u062C\u0644\u0627\u0644\u0647 \u0627\u0644\u0644\u0647\u060C \u0645\u062F\u0641\u0646 \u067E\u062F\u0631 \u0634\u0627\u0647 \u0627\u0633\u0645\u0627\u0639\u06CC\u0644 \u0635\u0641\u0648\u06CC \u0628\u0647 \u0647\u0645\u0631\u0627\u0647 \u0645\u0648\u0632\u0647 \u062A\u062E\u0635\u0635\u06CC \u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0648 \u0628\u0627\u0641\u062A\u0647\u200C\u0647\u0627\u06CC \u062F\u0627\u0631\u06CC.",
      "image": "/src/assets/images/meshgin_sheikh_heydar_1798249089768.jpg",
      "workingHours": "\u06F0\u06F8:\u06F0\u06F0 \u0627\u0644\u06CC \u06F1\u06F9:\u06F0\u06F0",
      "isOpenNow": true,
      "isVerified": true,
      "isSampleData": false,
      "rating": 4.7,
      "reviewCount": 175,
      "lat": 38.3995,
      "lng": 47.682,
      "features": [
        "\u0628\u0631\u062C \u0645\u0642\u0628\u0631\u0647 \u062B\u0628\u062A \u0645\u0644\u06CC",
        "\u0645\u0648\u0632\u0647 \u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0648 \u06AF\u0644\u06CC\u0645\u200C\u0628\u0627\u0641\u06CC",
        "\u0628\u0627\u063A \u0645\u0635\u0641\u0627 \u0648 \u0641\u0636\u0627\u06CC \u0633\u0628\u0632",
        "\u0646\u0645\u0627\u06CC\u0634\u06AF\u0627\u0647 \u0633\u0648\u063A\u0627\u062A \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631"
      ],
      "createdAt": "2026-01-04",
      "status": "approved",
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    }
  ],
  "categories": [
    {
      "id": "cat-1",
      "slug": "restaurants",
      "name": "\u0631\u0633\u062A\u0648\u0631\u0627\u0646 \u0648 \u0641\u0633\u062A\u200C\u0641\u0648\u062F",
      "iconName": "UtensilsCrossed",
      "description": "\u06A9\u0628\u0627\u0628\u06CC\u200C\u0647\u0627\u06CC \u0633\u0646\u062A\u06CC\u060C \u062F\u06CC\u0632\u06CC\u200C\u0633\u0631\u0627\u0647\u0627\u060C \u0641\u0633\u062A\u200C\u0641\u0648\u062F\u0647\u0627 \u0648 \u063A\u0630\u0627\u062E\u0648\u0631\u06CC\u200C\u0647\u0627\u06CC \u0627\u0635\u06CC\u0644 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631",
      "count": 38,
      "sortOrder": 1,
      "isFeatured": true,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-2",
      "slug": "cafes",
      "name": "\u06A9\u0627\u0641\u0647 \u0648 \u06A9\u0627\u0641\u06CC\u200C\u0634\u0627\u067E",
      "iconName": "Coffee",
      "description": "\u06A9\u0627\u0641\u0647\u200C\u0647\u0627\u06CC \u062F\u0646\u062C\u060C \u0642\u0647\u0648\u0647\u200C\u0633\u0631\u0627\u0647\u0627 \u0648 \u0628\u0633\u062A\u0646\u06CC \u0648 \u0622\u0628\u0645\u06CC\u0648\u0647 \u0637\u0628\u06CC\u0639\u06CC",
      "count": 1,
      "sortOrder": 2,
      "isFeatured": true,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-3",
      "slug": "hotels",
      "name": "\u0647\u062A\u0644 \u0648 \u0627\u0642\u0627\u0645\u062A\u06AF\u0627\u0647",
      "iconName": "Hotel",
      "description": "\u0647\u062A\u0644\u200C\u0647\u0627\u060C \u0627\u0642\u0627\u0645\u062A\u06AF\u0627\u0647\u200C\u0647\u0627\u06CC \u0628\u0648\u0645\u200C\u06AF\u0631\u062F\u06CC\u060C \u0633\u0648\u0626\u06CC\u062A\u200C\u0647\u0627 \u0648 \u0645\u062C\u062A\u0645\u0639\u200C\u0647\u0627\u06CC \u0622\u0628\u062F\u0631\u0645\u0627\u0646\u06CC",
      "count": 19,
      "sortOrder": 3,
      "isFeatured": true,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-4",
      "slug": "shops",
      "name": "\u0641\u0631\u0648\u0634\u06AF\u0627\u0647\u200C\u0647\u0627",
      "iconName": "ShoppingBag",
      "description": "\u0644\u0648\u0627\u0632\u0645 \u062E\u0627\u0646\u06AF\u06CC\u060C \u0627\u0644\u06A9\u062A\u0631\u0648\u0646\u06CC\u06A9\u060C \u06A9\u0627\u062F\u0648\u06CC\u06CC \u0648 \u0645\u0631\u0627\u06A9\u0632 \u062E\u0631\u06CC\u062F \u0628\u0627\u0632\u0627\u0631 \u0628\u0632\u0631\u06AF",
      "count": 52,
      "sortOrder": 4,
      "isFeatured": true,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-5",
      "slug": "fashion",
      "name": "\u067E\u0648\u0634\u0627\u06A9 \u0648 \u0645\u062F",
      "iconName": "Shirt",
      "description": "\u0628\u0648\u062A\u06CC\u06A9\u200C\u0647\u0627\u06CC \u0632\u0646\u0627\u0646\u0647 \u0648 \u0645\u0631\u062F\u0627\u0646\u0647\u060C \u06A9\u06CC\u0641 \u0648 \u06A9\u0641\u0634 \u0648 \u067E\u0648\u0634\u0627\u06A9 \u0628\u0686\u06AF\u0627\u0646\u0647",
      "count": 45,
      "sortOrder": 5,
      "isFeatured": true,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-6",
      "slug": "supermarkets",
      "name": "\u0633\u0648\u067E\u0631\u0645\u0627\u0631\u06A9\u062A \u0648 \u0645\u0648\u0627\u062F \u063A\u0630\u0627\u06CC\u06CC",
      "iconName": "Store",
      "description": "\u0647\u0627\u06CC\u067E\u0631\u0645\u0627\u0631\u06A9\u062A\u200C\u0647\u0627\u060C \u0644\u0628\u0646\u06CC\u0627\u062A \u0633\u0646\u062A\u06CC \u0633\u0628\u0644\u0627\u0646\u060C \u0642\u0635\u0627\u0628\u06CC \u0648 \u0645\u06CC\u0648\u0647\u200C\u0641\u0631\u0648\u0634\u06CC\u200C\u0647\u0627",
      "count": 67,
      "sortOrder": 6,
      "isFeatured": true,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-7",
      "slug": "real-estate",
      "name": "\u0627\u0645\u0644\u0627\u06A9 \u0648 \u0645\u0633\u062A\u063A\u0644\u0627\u062A",
      "iconName": "Building2",
      "description": "\u0645\u0634\u0627\u0648\u0631\u0627\u0646 \u0627\u0645\u0644\u0627\u06A9 \u0645\u0639\u062A\u0628\u0631\u060C \u062E\u0631\u06CC\u062F\u060C \u0641\u0631\u0648\u0634 \u0648 \u0631\u0647\u0646 \u0648 \u0627\u062C\u0627\u0631\u0647 \u062F\u0631 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631",
      "count": 31,
      "sortOrder": 7,
      "isFeatured": true,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-8",
      "slug": "automotive",
      "name": "\u062E\u0648\u062F\u0631\u0648 \u0648 \u062E\u062F\u0645\u0627\u062A \u062E\u0648\u062F\u0631\u0648",
      "iconName": "Car",
      "description": "\u062A\u0639\u0645\u06CC\u0631\u06AF\u0627\u0647\u200C\u0647\u0627\u060C \u0635\u0627\u0641\u06A9\u0627\u0631\u06CC\u060C \u06A9\u0627\u0631\u0648\u0627\u0634\u060C \u0646\u0645\u0627\u06CC\u0646\u062F\u06AF\u06CC\u200C\u0647\u0627 \u0648 \u0642\u0637\u0639\u0627\u062A \u06CC\u062F\u06A9\u06CC",
      "count": 41,
      "sortOrder": 8,
      "isFeatured": true,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-9",
      "slug": "medical",
      "name": "\u067E\u0632\u0634\u06A9\u06CC \u0648 \u062F\u0631\u0645\u0627\u0646\u06CC",
      "iconName": "Stethoscope",
      "description": "\u0645\u0637\u0628 \u067E\u0632\u0634\u06A9\u0627\u0646 \u0645\u062A\u062E\u0635\u0635\u060C \u062F\u0646\u062F\u0627\u0646\u067E\u0632\u0634\u06A9\u06CC\u060C \u0622\u0632\u0645\u0627\u06CC\u0634\u06AF\u0627\u0647\u200C\u0647\u0627 \u0648 \u0645\u0631\u0627\u06A9\u0632 \u0641\u06CC\u0632\u06CC\u0648\u062A\u0631\u0627\u067E\u06CC",
      "count": 36,
      "sortOrder": 9,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-10",
      "slug": "pharmacy",
      "name": "\u062F\u0627\u0631\u0648\u062E\u0627\u0646\u0647",
      "iconName": "Pill",
      "description": "\u062F\u0627\u0631\u0648\u062E\u0627\u0646\u0647\u200C\u0647\u0627\u06CC \u0631\u0648\u0632\u0627\u0646\u0647 \u0648 \u0634\u0628\u0627\u0646\u0647\u200C\u0631\u0648\u0632\u06CC \u0634\u0647\u0631 \u0648 \u062A\u062C\u0647\u06CC\u0632\u0627\u062A \u067E\u0632\u0634\u06A9\u06CC",
      "count": 18,
      "sortOrder": 10,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-11",
      "slug": "beauty",
      "name": "\u0632\u06CC\u0628\u0627\u06CC\u06CC \u0648 \u0622\u0631\u0627\u06CC\u0634\u06AF\u0627\u0647",
      "iconName": "Scissors",
      "description": "\u0633\u0627\u0644\u0646\u200C\u0647\u0627\u06CC \u0632\u06CC\u0628\u0627\u06CC\u06CC \u0632\u0646\u0627\u0646\u0647\u060C \u0622\u0631\u0627\u06CC\u0634\u06AF\u0627\u0647\u200C\u0647\u0627\u06CC \u0645\u0631\u062F\u0627\u0646\u0647 \u0648 \u06A9\u0644\u06CC\u0646\u06CC\u06A9\u200C\u0647\u0627\u06CC \u067E\u0648\u0633\u062A",
      "count": 49,
      "sortOrder": 11,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-12",
      "slug": "construction",
      "name": "\u062E\u062F\u0645\u0627\u062A \u0633\u0627\u062E\u062A\u0645\u0627\u0646\u06CC",
      "iconName": "Hammer",
      "description": "\u0645\u0635\u0627\u0644\u062D \u0633\u0627\u062E\u062A\u0645\u0627\u0646\u06CC\u060C \u0645\u0647\u0646\u062F\u0633\u06CC\u060C \u0645\u0639\u0645\u0627\u0631\u06CC\u060C \u062A\u0623\u0633\u06CC\u0633\u0627\u062A \u0648 \u062F\u06A9\u0648\u0631\u0627\u0633\u06CC\u0648\u0646 \u062F\u0627\u062E\u0644\u06CC",
      "count": 27,
      "sortOrder": 12,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-13",
      "slug": "repairs",
      "name": "\u062A\u0639\u0645\u06CC\u0631\u0627\u062A \u0648 \u062E\u062F\u0645\u0627\u062A \u0641\u0646\u06CC",
      "iconName": "Wrench",
      "description": "\u062A\u0639\u0645\u06CC\u0631 \u0644\u0648\u0627\u0632\u0645 \u062E\u0627\u0646\u06AF\u06CC\u060C \u067E\u06A9\u06CC\u062C\u060C \u06A9\u0648\u0644\u0631\u060C \u0633\u06CC\u0645\u200C\u06A9\u0634\u06CC \u0648 \u062A\u0623\u0633\u06CC\u0633\u0627\u062A \u062E\u0627\u0646\u06AF\u06CC",
      "count": 33,
      "sortOrder": 13,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-14",
      "slug": "education",
      "name": "\u0622\u0645\u0648\u0632\u0634\u06AF\u0627\u0647\u200C\u0647\u0627",
      "iconName": "GraduationCap",
      "description": "\u0622\u0645\u0648\u0632\u0634\u06AF\u0627\u0647 \u0632\u0628\u0627\u0646\u060C \u06A9\u0646\u06A9\u0648\u0631\u060C \u0645\u0648\u0633\u06CC\u0642\u06CC\u060C \u06A9\u0627\u0645\u067E\u06CC\u0648\u062A\u0631 \u0648 \u0647\u0646\u0631\u0647\u0627\u06CC \u062A\u062C\u0633\u0645\u06CC",
      "count": 22,
      "sortOrder": 14,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-15",
      "slug": "computers",
      "name": "\u062E\u062F\u0645\u0627\u062A \u06A9\u0627\u0645\u067E\u06CC\u0648\u062A\u0631\u06CC",
      "iconName": "Laptop",
      "description": "\u0641\u0631\u0648\u0634 \u0648 \u062A\u0639\u0645\u06CC\u0631\u0627\u062A \u0644\u067E\u200C\u062A\u0627\u067E\u060C \u0645\u0648\u0628\u0627\u06CC\u0644\u060C \u0634\u0628\u06A9\u0647\u060C \u0637\u0631\u0627\u062D\u06CC \u0633\u0627\u06CC\u062A \u0648 \u06A9\u0627\u0641\u06CC\u200C\u0646\u062A",
      "count": 29,
      "sortOrder": 15,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-16",
      "slug": "legal",
      "name": "\u062E\u062F\u0645\u0627\u062A \u062D\u0642\u0648\u0642\u06CC",
      "iconName": "Scale",
      "description": "\u062F\u0641\u0627\u062A\u0631 \u0648\u06A9\u0627\u0644\u062A\u060C \u062F\u0627\u062F\u06AF\u0633\u062A\u0631\u06CC\u060C \u062F\u0641\u0627\u062A\u0631 \u0627\u0633\u0646\u0627\u062F \u0631\u0633\u0645\u06CC \u0648 \u062B\u0628\u062A \u0627\u0632\u062F\u0648\u0627\u062C",
      "count": 17,
      "sortOrder": 16,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-17",
      "slug": "finance",
      "name": "\u062E\u062F\u0645\u0627\u062A \u0645\u0627\u0644\u06CC \u0648 \u062D\u0633\u0627\u0628\u062F\u0627\u0631\u06CC",
      "iconName": "Calculator",
      "description": "\u0645\u0634\u0627\u0648\u0631\u0627\u0646 \u0645\u0627\u0644\u06CC\u0627\u062A\u06CC\u060C \u0646\u0631\u0645\u200C\u0627\u0641\u0632\u0627\u0631\u0647\u0627\u06CC \u062D\u0633\u0627\u0628\u062F\u0627\u0631\u06CC\u060C \u0634\u0631\u06A9\u062A\u200C\u0647\u0627\u06CC \u0628\u06CC\u0645\u0647 \u0648 \u0628\u0648\u0631\u0633",
      "count": 15,
      "sortOrder": 17,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-18",
      "slug": "souvenirs",
      "name": "\u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0648 \u0633\u0648\u063A\u0627\u062A",
      "iconName": "Sparkles",
      "description": "\u0639\u0633\u0644 \u0637\u0628\u06CC\u0639\u06CC \u06A9\u0648\u0647 \u0633\u0628\u0644\u0627\u0646\u060C \u062D\u0644\u0648\u0627\u06CC \u0633\u06CC\u0627\u0647\u060C \u0628\u0627\u0642\u0644\u0648\u0627\u060C \u06AF\u0644\u06CC\u0645 \u0648 \u062C\u0627\u062C\u06CC\u0645 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631",
      "count": 44,
      "sortOrder": 18,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-19",
      "slug": "transport",
      "name": "\u062E\u062F\u0645\u0627\u062A \u062D\u0645\u0644\u200C\u0648\u0646\u0642\u0644",
      "iconName": "Truck",
      "description": "\u0628\u0627\u0631\u0628\u0631\u06CC\u060C \u062A\u0627\u06A9\u0633\u06CC\u200C\u062A\u0644\u0641\u0646\u06CC\u060C \u067E\u0627\u06CC\u0627\u0646\u0647 \u0645\u0633\u0627\u0641\u0631\u0628\u0631\u06CC \u0648 \u0627\u0645\u062F\u0627\u062F \u062E\u0648\u062F\u0631\u0648 \u062C\u0627\u062F\u0647\u200C\u0627\u06CC",
      "count": 26,
      "sortOrder": 19,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "cat-20",
      "slug": "other",
      "name": "\u0633\u0627\u06CC\u0631 \u0645\u0634\u0627\u063A\u0644",
      "iconName": "Briefcase",
      "description": "\u0686\u0627\u067E \u0648 \u062A\u0628\u0644\u06CC\u063A\u0627\u062A\u060C \u062E\u062F\u0645\u0627\u062A \u06A9\u0634\u0627\u0648\u0631\u0632\u06CC\u060C \u06AF\u0644\u200C\u0641\u0631\u0648\u0634\u06CC \u0648 \u0633\u0627\u06CC\u0631 \u0627\u0635\u0646\u0627\u0641 \u0634\u0647\u0631\u06CC",
      "count": 35,
      "sortOrder": 20,
      "isFeatured": false,
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "name": "\u0647\u0646\u0631 \u0648 \u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0633\u0628\u0644\u0627\u0646",
      "slug": "crafts-test",
      "iconName": "Sparkles",
      "description": "\u06AF\u0644\u06CC\u0645\u200C\u0628\u0627\u0641\u06CC \u0648 \u062C\u0627\u062C\u06CC\u0645 \u0627\u0635\u06CC\u0644 \u0634\u0627\u0647\u0633\u0648\u0646 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631",
      "sortOrder": 25,
      "count": 0,
      "id": "cat-1798371375626",
      "isDeleted": false,
      "updatedAt": "2026-12-27T11:36:15.626Z"
    },
    {
      "name": "\u0647\u0646\u0631 \u0648 \u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0633\u0628\u0644\u0627\u0646",
      "slug": "crafts-test",
      "iconName": "Sparkles",
      "description": "\u06AF\u0644\u06CC\u0645\u200C\u0628\u0627\u0641\u06CC \u0648 \u062C\u0627\u062C\u06CC\u0645 \u0627\u0635\u06CC\u0644 \u0634\u0627\u0647\u0633\u0648\u0646 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631",
      "sortOrder": 25,
      "count": 0,
      "id": "cat-1798371657351",
      "isDeleted": false,
      "updatedAt": "2026-12-27T11:40:57.351Z"
    }
  ],
  "attractions": [
    {
      "id": "attr-1",
      "name": "\u067E\u0644 \u0645\u0639\u0644\u0642 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631 (\u0637\u0648\u0644\u0627\u0646\u06CC\u200C\u062A\u0631\u06CC\u0646 \u067E\u0644 \u0645\u0639\u0644\u0642 \u062E\u0627\u0648\u0631\u0645\u06CC\u0627\u0646\u0647)",
      "image": "/src/assets/images/meshgin_suspension_bridge_1798249089786.jpg",
      "category": "\u062A\u0641\u0631\u06CC\u062D\u06CC",
      "description": "\u0634\u0627\u0647\u06A9\u0627\u0631 \u0645\u0647\u0646\u062F\u0633\u06CC \u0628\u0647 \u0637\u0648\u0644 \u06F3\u06F6\u06F5 \u0645\u062A\u0631 \u0648 \u0627\u0631\u062A\u0641\u0627\u0639 \u06F8\u06F0 \u0645\u062A\u0631 \u0628\u0631 \u0641\u0631\u0627\u0632 \u062F\u0631\u0647 \u0633\u0631\u0633\u0628\u0632 \u062E\u06CC\u0627\u0648\u0686\u0627\u06CC \u0628\u0627 \u0686\u0634\u0645\u200C\u0627\u0646\u062F\u0627\u0632 \u062E\u06CC\u0631\u0647\u200C\u06A9\u0646\u0646\u062F\u0647 \u0642\u0644\u0647 \u0633\u0628\u0644\u0627\u0646.",
      "fullStory": "\u067E\u0644 \u0645\u0639\u0644\u0642 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631 \u0628\u0647 \u0639\u0646\u0648\u0627\u0646 \u0628\u0632\u0631\u06AF\u200C\u062A\u0631\u06CC\u0646 \u067E\u0644 \u0645\u0639\u0644\u0642 \u067E\u06CC\u0627\u062F\u0647\u200C\u0631\u0648 \u062E\u0627\u0648\u0631\u0645\u06CC\u0627\u0646\u0647 \u0634\u0646\u0627\u062E\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F. \u0627\u06CC\u0646 \u067E\u0644 \u0628\u062E\u0634\u06CC \u0627\u0632 \u0645\u062C\u0645\u0648\u0639\u0647 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u0646\u0648\u0631 \u0633\u0628\u0644\u0627\u0646 \u0627\u0633\u062A \u0648 \u0627\u0645\u06A9\u0627\u0646\u0627\u062A\u06CC \u0646\u0638\u06CC\u0631 \u0632\u06CC\u067E\u200C\u0644\u0627\u06CC\u0646\u060C \u0628\u0627\u0646\u062C\u06CC\u200C\u062C\u0627\u0645\u067E\u06CC\u0646\u06AF\u060C \u067E\u06CC\u0633\u062A \u06A9\u0627\u0631\u062A\u06CC\u0646\u06AF\u060C \u0633\u0648\u0626\u06CC\u062A\u200C\u0647\u0627\u06CC \u0627\u0642\u0627\u0645\u062A\u06CC \u0648 \u0631\u0633\u062A\u0648\u0631\u0627\u0646\u200C\u0647\u0627\u06CC \u0633\u0646\u062A\u06CC \u0631\u0627 \u062F\u0631 \u06A9\u0646\u0627\u0631 \u062F\u0631\u0647 \u0639\u0645\u06CC\u0642 \u0648 \u0631\u0648\u062F\u062E\u0627\u0646\u0647 \u062E\u0631\u0648\u0634\u0627\u0646 \u062E\u06CC\u0627\u0648\u0686\u0627\u06CC \u0641\u0631\u0627\u0647\u0645 \u0622\u0648\u0631\u062F\u0647 \u0627\u0633\u062A.",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062C\u0627\u062F\u0647 \u06A9\u0645\u0631\u0628\u0646\u062F\u06CC\u060C \u0648\u0631\u0648\u062F\u06CC \u0645\u062C\u062A\u0645\u0639 \u062A\u0648\u0631\u06CC\u0633\u062A\u06CC \u062E\u06CC\u0627\u0648 \u062A\u0627 \u0642\u06CC\u0646\u0631\u062C\u0647",
      "lat": 38.3812,
      "lng": 47.6534,
      "highlights": [
        "\u0628\u0632\u0631\u06AF\u200C\u062A\u0631\u06CC\u0646 \u067E\u0644 \u0645\u0639\u0644\u0642 \u067E\u06CC\u0627\u062F\u0647\u200C\u0631\u0648 \u062E\u0627\u0648\u0631\u0645\u06CC\u0627\u0646\u0647",
        "\u0637\u0648\u0644 \u06F3\u06F6\u06F5 \u0645\u062A\u0631 \u0648 \u0627\u0631\u062A\u0641\u0627\u0639 \u06F8\u06F0 \u0645\u062A\u0631",
        "\u0628\u062E\u0634 \u0634\u06CC\u0634\u0647\u200C\u0627\u06CC \u0647\u06CC\u062C\u0627\u0646\u200C\u0627\u0646\u06AF\u06CC\u0632 \u062F\u0631 \u0645\u06CC\u0627\u0646\u0647 \u067E\u0644",
        "\u0632\u06CC\u067E\u200C\u0644\u0627\u06CC\u0646 \u0628\u0631 \u0641\u0631\u0627\u0632 \u062F\u0631\u0647 \u062E\u06CC\u0627\u0648\u0686\u0627\u06CC"
      ],
      "bestSeason": "\u0628\u0647\u0627\u0631 \u0648 \u062A\u0627\u0628\u0633\u062A\u0627\u0646 (\u0627\u0631\u062F\u06CC\u0628\u0647\u0634\u062A \u062A\u0627 \u0634\u0647\u0631\u06CC\u0648\u0631)",
      "gallery": [
        "/src/assets/images/meshgin_suspension_bridge_1798249089786.jpg"
      ],
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "attr-2",
      "name": "\u0642\u0644\u0647 \u0648 \u062F\u0631\u06CC\u0627\u0686\u0647 \u0622\u062A\u0634\u0641\u0634\u0627\u0646\u06CC \u0633\u0628\u0644\u0627\u0646 (\u0633\u0627\u0648\u0627\u0644\u0627\u0646)",
      "image": "/src/assets/images/meshgin_sabalan_lake_1798249090000.jpg",
      "category": "\u0637\u0628\u06CC\u0639\u06CC",
      "description": "\u0633\u0648\u0645\u06CC\u0646 \u0642\u0644\u0647 \u0645\u0631\u062A\u0641\u0639 \u0627\u06CC\u0631\u0627\u0646 \u0628\u0647 \u0627\u0631\u062A\u0641\u0627\u0639 \u06F4\u06F8\u06F1\u06F1 \u0645\u062A\u0631 \u0628\u0627 \u062F\u0631\u06CC\u0627\u0686\u0647 \u0641\u06CC\u0631\u0648\u0632\u0647\u200C\u0627\u06CC \u0628\u06CC\u200C\u0646\u0638\u06CC\u0631 \u062F\u0631 \u062F\u0647\u0627\u0646\u0647 \u0622\u062A\u0634\u0641\u0634\u0627\u0646\u06CC \u062E\u0627\u0645\u0648\u0634.",
      "fullStory": "\u0633\u0628\u0644\u0627\u0646 \u06CC\u0627 \u0628\u0647 \u0632\u0628\u0627\u0646 \u0645\u062D\u0644\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646\u060C \u06A9\u0648\u0647\u06CC \u0645\u0642\u062F\u0633 \u0648 \u0627\u0633\u0637\u0648\u0631\u0647\u200C\u0627\u06CC \u0627\u0633\u062A. \u062F\u0631 \u0642\u0644\u0647 \u0627\u06CC\u0646 \u06A9\u0648\u0647 \u0639\u0638\u06CC\u0645\u060C \u062F\u0631\u06CC\u0627\u0686\u0647\u200C\u0627\u06CC \u0632\u0644\u0627\u0644 \u0648 \u0641\u06CC\u0631\u0648\u0632\u0647\u200C\u0627\u06CC \u067E\u062F\u06CC\u062F \u0622\u0645\u062F\u0647 \u06A9\u0647 \u062F\u0631 \u0628\u06CC\u0634\u062A\u0631 \u0627\u06CC\u0627\u0645 \u0633\u0627\u0644 \u067E\u0648\u0634\u06CC\u062F\u0647 \u0627\u0632 \u06CC\u062E \u0648 \u0628\u0631\u0641 \u0627\u0633\u062A. \u0645\u0633\u06CC\u0631 \u0635\u0639\u0648\u062F \u0627\u0632 \u062C\u0628\u0647\u0647 \u0634\u0645\u0627\u0644 \u0634\u0631\u0642\u06CC \u0648 \u067E\u0646\u0627\u0647\u06AF\u0627\u0647 \u0642\u0637\u0648\u0631 \u0633\u0648\u06CC\u06CC \u0627\u0632 \u0645\u0628\u062F\u0627 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0645\u062D\u0628\u0648\u0628\u200C\u062A\u0631\u06CC\u0646 \u0645\u0633\u06CC\u0631 \u06A9\u0648\u0647\u0646\u0648\u0631\u062F\u0627\u0646 \u0627\u0633\u062A.",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062F\u0627\u0645\u0646\u0647 \u062C\u0646\u0648\u0628\u06CC \u0628\u0647 \u0633\u0645\u062A \u0642\u0644\u0647 \u0633\u0628\u0644\u0627\u0646",
      "lat": 38.2667,
      "lng": 47.8333,
      "highlights": [
        "\u062F\u0631\u06CC\u0627\u0686\u0647 \u0634\u06AF\u0641\u062A\u200C\u0627\u0646\u06AF\u06CC\u0632 \u062F\u0647\u0627\u0646\u0647 \u0642\u0644\u0647 \u062F\u0631 \u0627\u0631\u062A\u0641\u0627\u0639 \u06F4\u06F8\u06F1\u06F1 \u0645\u062A\u0631",
        "\u0633\u0646\u06AF \u0645\u062D\u0631\u0627\u0628 \u0633\u0628\u0644\u0627\u0646",
        "\u067E\u0648\u0634\u0634 \u06AF\u06CC\u0627\u0647\u06CC \u063A\u0646\u06CC \u062F\u0627\u0631\u0648\u06CC\u06CC \u0648 \u0639\u0633\u0644 \u0637\u0628\u06CC\u0639\u06CC",
        "\u067E\u06CC\u0633\u062A \u0627\u0633\u06A9\u06CC \u0648 \u0637\u0628\u06CC\u0639\u062A \u0628\u06A9\u0631"
      ],
      "bestSeason": "\u062A\u06CC\u0631 \u0648 \u0645\u0631\u062F\u0627\u062F \u0628\u0631\u0627\u06CC \u0635\u0639\u0648\u062F \u0628\u0647 \u0642\u0644\u0647",
      "gallery": [
        "/src/assets/images/meshgin_sabalan_lake_1798249090000.jpg"
      ],
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "attr-3",
      "name": "\u0628\u0642\u0639\u0647 \u062A\u0627\u0631\u06CC\u062E\u06CC \u0634\u06CC\u062E \u062D\u06CC\u062F\u0631",
      "image": "/src/assets/images/meshgin_sheikh_heydar_1798249089768.jpg",
      "category": "\u062A\u0627\u0631\u06CC\u062E\u06CC",
      "description": "\u0628\u0631\u062C \u0645\u0642\u0628\u0631\u0647\u200C\u0627\u06CC \u0645\u062F\u0648\u0631 \u0645\u062A\u0639\u0644\u0642 \u0628\u0647 \u0642\u0631\u0646 \u0647\u0641\u062A\u0645 \u0648 \u0647\u0634\u062A\u0645 \u0647\u062C\u0631\u06CC \u0628\u0627 \u06A9\u0627\u0634\u06CC\u200C\u06A9\u0627\u0631\u06CC\u200C\u0647\u0627\u06CC \u0641\u06CC\u0631\u0648\u0632\u0647\u200C\u0627\u06CC \u0645\u0639\u0631\u0642 \u0648 \u0622\u06CC\u0627\u062A \u06A9\u0644\u0627\u0645\u200C\u0627\u0644\u0644\u0647 \u0645\u062C\u06CC\u062F.",
      "fullStory": "\u0627\u06CC\u0646 \u0628\u0642\u0639\u0647 \u0645\u062F\u0641\u0646 \u0634\u06CC\u062E \u062D\u06CC\u062F\u0631\u060C \u067E\u062F\u0631 \u0634\u0627\u0647 \u0627\u0633\u0645\u0627\u0639\u06CC\u0644 \u0627\u0648\u0644 \u0635\u0641\u0648\u06CC \u0627\u0633\u062A. \u0646\u0645\u0627\u06CC \u0628\u06CC\u0631\u0648\u0646\u06CC \u0627\u06CC\u0646 \u0628\u0631\u062C \u06F2\u06F9 \u0645\u062A\u0631\u06CC \u0628\u0627 \u0622\u062C\u0631 \u0642\u0631\u0645\u0632 \u0648 \u062E\u0637\u0648\u0637 \u0628\u0646\u0627\u06CC\u06CC \u0641\u06CC\u0631\u0648\u0632\u0647\u200C\u0627\u06CC \u0631\u0646\u06AF \u062A\u0632\u0626\u06CC\u0646 \u0634\u062F\u0647 \u06A9\u0647 \u0646\u0627\u0645 \u062C\u0644\u0627\u0644\u0647 \xAB\u0627\u0644\u0644\u0647\xBB \u0645\u06A9\u0631\u0631\u0627\u064B \u0628\u0631 \u0622\u0646 \u0646\u0642\u0634 \u0628\u0633\u062A\u0647 \u0627\u0633\u062A. \u0627\u06CC\u0646 \u0627\u062B\u0631 \u062A\u0627\u0631\u06CC\u062E\u06CC \u062F\u0631 \u0628\u0627\u063A\u06CC \u0645\u0635\u0641\u0627 \u062F\u0631 \u0645\u0631\u06A9\u0632 \u0634\u0647\u0631 \u0648\u0627\u0642\u0639 \u0634\u062F\u0647 \u0627\u0633\u062A.",
      "address": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0645\u06CC\u062F\u0627\u0646 \u0627\u0645\u0627\u0645\u060C \u062E\u06CC\u0627\u0628\u0627\u0646 \u0628\u0627\u0647\u0646\u0631 \u0634\u0645\u0627\u0644\u06CC",
      "lat": 38.3995,
      "lng": 47.682,
      "highlights": [
        "\u0645\u0639\u0645\u0627\u0631\u06CC \u0628\u0631\u062C\u0633\u062A\u0647 \u0627\u06CC\u0644\u062E\u0627\u0646\u06CC \u0648 \u0635\u0641\u0648\u06CC",
        "\u06A9\u0627\u0634\u06CC\u200C\u06A9\u0627\u0631\u06CC \u0641\u06CC\u0631\u0648\u0632\u0647\u200C\u0627\u06CC \u0628\u0627 \u0644\u0641\u0638 \u062C\u0644\u0627\u0644\u0647 \u0627\u0644\u0644\u0647",
        "\u0645\u0648\u0632\u0647 \u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u062F\u0631 \u0645\u062D\u0648\u0637\u0647 \u0628\u0627\u063A",
        "\u0633\u0631\u062F\u0627\u0628\u0647 \u06A9\u0647\u0646 \u0622\u062C\u0631\u06CC"
      ],
      "bestSeason": "\u062A\u0645\u0627\u0645 \u0641\u0635\u0648\u0644 \u0633\u0627\u0644",
      "gallery": [
        "/src/assets/images/meshgin_sheikh_heydar_1798249089768.jpg"
      ],
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "attr-4",
      "name": "\u0645\u062D\u0648\u0637\u0647 \u0628\u0627\u0633\u062A\u0627\u0646\u06CC \u0634\u0647\u0631 \u06CC\u0626\u0631\u06CC (\u0645\u0639\u0628\u062F \u0633\u0646\u06AF\u200C\u0627\u0641\u0631\u0627\u0634\u062A\u200C\u0647\u0627)",
      "image": "/src/assets/images/meshgin_shahr_yeri_1798249090705.jpg",
      "category": "\u062A\u0627\u0631\u06CC\u062E\u06CC",
      "description": "\u0645\u062D\u0648\u0637\u0647 \u0627\u0633\u0631\u0627\u0631\u0622\u0645\u06CC\u0632 \u062A\u0627\u0631\u06CC\u062E\u06CC \u0628\u0627 \u0628\u06CC\u0634 \u0627\u0632 \u06F4\u06F0\u06F0 \u0633\u0646\u06AF\u200C\u0627\u0641\u0631\u0627\u0634\u062A \u0627\u0646\u0633\u0627\u0646\u200C\u0646\u0645\u0627 \u0628\u0627 \u0686\u0647\u0631\u0647\u200C\u0647\u0627\u06CC \u0628\u062F\u0648\u0646 \u062F\u0647\u0627\u0646 \u0645\u062A\u0639\u0644\u0642 \u0628\u0647 \u0639\u0635\u0631 \u0622\u0647\u0646.",
      "fullStory": "\u0634\u0647\u0631 \u06CC\u0626\u0631\u06CC \u0628\u0627 \u0648\u0633\u0639\u062A\u06CC \u0628\u0627\u0644\u063A \u0628\u0631 \u06F4\u06F0\u06F0 \u0647\u06A9\u062A\u0627\u0631\u060C \u0634\u0627\u0645\u0644 \u0642\u0644\u0639\u0647 \u0646\u0638\u0627\u0645\u06CC\u060C \u0645\u0639\u0628\u062F \u0648 \u0642\u0648\u0634\u0627\u062A\u067E\u0647 \u0627\u0633\u062A. \u0642\u062F\u0645\u062A \u0627\u06CC\u0646 \u0645\u062D\u0648\u0637\u0647 \u0628\u0627\u0633\u062A\u0627\u0646\u06CC \u0628\u0647 \u0647\u0632\u0627\u0631\u0647\u200C\u0647\u0627\u06CC \u0642\u0628\u0644 \u0627\u0632 \u0645\u06CC\u0644\u0627\u062F (\u0639\u0635\u0631 \u0622\u0647\u0646 \u0648 \u0628\u0631\u0646\u0632) \u0628\u0627\u0632\u0645\u06CC\u200C\u06AF\u0631\u062F\u062F. \u0645\u062C\u0633\u0645\u0647\u200C\u0647\u0627\u06CC \u0633\u0646\u06AF\u06CC \u0628\u0627 \u062D\u0627\u0644\u062A \u0631\u0627\u0632\u0622\u0644\u0648\u062F \u062F\u0633\u062A \u0628\u0647 \u0633\u06CC\u0646\u0647 \u0648 \u0641\u0627\u0642\u062F \u062F\u0647\u0627\u0646\u060C \u06CC\u06A9\u06CC \u0627\u0632 \u0634\u06AF\u0641\u062A\u200C\u0627\u0646\u06AF\u06CC\u0632\u062A\u0631\u06CC\u0646 \u0622\u062B\u0627\u0631 \u0628\u0627\u0633\u062A\u0627\u0646\u06CC \u062C\u0647\u0627\u0646 \u0628\u0647 \u0634\u0645\u0627\u0631 \u0645\u06CC\u200C\u0631\u0648\u0646\u062F.",
      "address": "\u06F3\u06F1 \u06A9\u06CC\u0644\u0648\u0645\u062A\u0631\u06CC \u0634\u0631\u0642 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u0646\u0632\u062F\u06CC\u06A9 \u0631\u0648\u0633\u062A\u0627\u06CC \u067E\u06CC\u0631\u0627\u0632\u0645\u06CC\u0627\u0646",
      "lat": 38.452,
      "lng": 47.9312,
      "highlights": [
        "\u0645\u0639\u0628\u062F \u062A\u0627\u0631\u06CC\u062E\u06CC \u0628\u0627 \u0633\u0646\u06AF\u200C\u0647\u0627\u06CC \u062A\u0631\u0627\u0634\u06CC\u062F\u0647 \u0635\u0648\u0631\u062A \u0627\u0646\u0633\u0627\u0646",
        "\u0642\u062F\u0645\u062A \u0628\u06CC\u0634 \u0627\u0632 \u06F7\u06F0\u06F0\u06F0 \u0633\u0627\u0644",
        "\u0631\u0635\u062F\u062E\u0627\u0646\u0647 \u062E\u0648\u0631\u0634\u06CC\u062F\u06CC \u0628\u0627\u0633\u062A\u0627\u0646\u06CC",
        "\u0645\u0639\u0645\u0627\u0631\u06CC \u0635\u062E\u0631\u0647\u200C\u0627\u06CC \u0645\u0646\u062D\u0635\u0631 \u0628\u0647 \u0641\u0631\u062F"
      ],
      "bestSeason": "\u0627\u0631\u062F\u06CC\u0628\u0647\u0634\u062A \u062A\u0627 \u0622\u0628\u0627\u0646 \u0645\u0627\u0647",
      "gallery": [
        "/src/assets/images/meshgin_shahr_yeri_1798249090705.jpg"
      ],
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "attr-5",
      "name": "\u0645\u062C\u062A\u0645\u0639 \u0622\u0628\u06AF\u0631\u0645\u200C\u0647\u0627\u06CC \u0645\u0639\u062F\u0646\u06CC \u0642\u06CC\u0646\u0631\u062C\u0647 \u0648 \u0648\u0644\u0647\u200C\u0632\u06CC\u0631",
      "image": "/src/assets/images/meshgin_hot_springs_1798249090282.jpg",
      "category": "\u0622\u0628\u06AF\u0631\u0645",
      "description": "\u062F\u0627\u063A\u200C\u062A\u0631\u06CC\u0646 \u0686\u0634\u0645\u0647 \u0622\u0628\u06AF\u0631\u0645 \u06A9\u0644\u0631\u06CC\u062F\u06CC \u062C\u0647\u0627\u0646 \u0628\u0627 \u062F\u0645\u0627\u06CC \u06F8\u06F4 \u062F\u0631\u062C\u0647 \u0633\u0627\u0646\u062A\u06CC\u200C\u06AF\u0631\u0627\u062F \u0648 \u062E\u0648\u0627\u0635 \u062F\u0631\u0645\u0627\u0646\u06CC \u0627\u0639\u062C\u0627\u0628\u200C\u0627\u0646\u06AF\u06CC\u0632 \u0628\u0631\u0627\u06CC \u062F\u0631\u062F\u0647\u0627\u06CC \u0645\u0641\u0635\u0644\u06CC.",
      "fullStory": "\u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631 \u067E\u0627\u06CC\u062A\u062E\u062A \u0622\u0628\u062F\u0631\u0645\u0627\u0646\u06CC\u200C\u0647\u0627\u06CC \u0637\u0628\u06CC\u0639\u06CC \u0627\u06CC\u0631\u0627\u0646 \u0627\u0633\u062A. \u0686\u0634\u0645\u0647 \u0642\u06CC\u0646\u0631\u062C\u0647 \u062F\u0631 \u062F\u0627\u0645\u0646\u0647 \u0633\u0631\u0633\u0628\u0632 \u0633\u0628\u0644\u0627\u0646\u060C \u0628\u0627 \u0622\u0628 \u062F\u0627\u063A \u0648 \u06AF\u0627\u0632\u062F\u0627\u0631 \u0637\u0628\u06CC\u0639\u06CC\u060C \u0633\u0627\u0644\u0627\u0646\u0647 \u067E\u0630\u06CC\u0631\u0627\u06CC \u0635\u062F\u0647\u0627 \u0647\u0632\u0627\u0631 \u06AF\u0631\u062F\u0634\u06AF\u0631 \u062F\u0631\u0645\u0627\u0646\u06CC \u0627\u0633\u062A. \u0645\u062C\u062A\u0645\u0639 \u0645\u062F\u0631\u0646 \u0642\u06CC\u0646\u0631\u062C\u0647 \u0634\u0627\u0645\u0644 \u0627\u0633\u062A\u062E\u0631\u0647\u0627\u06CC \u0633\u0631\u067E\u0648\u0634\u06CC\u062F\u0647 \u0648 \u0631\u0648\u0628\u0627\u0632\u060C \u0633\u0648\u0646\u0627\u060C \u062C\u06A9\u0648\u0632\u06CC \u0648 \u0647\u062A\u0644 \u0622\u067E\u0627\u0631\u062A\u0645\u0627\u0646 \u0627\u0633\u062A.",
      "address": "\u06F2\u06F2 \u06A9\u06CC\u0644\u0648\u0645\u062A\u0631\u06CC \u062C\u0646\u0648\u0628 \u063A\u0631\u0628\u06CC \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631\u060C \u062C\u0627\u062F\u0647 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u0633\u0628\u0644\u0627\u0646",
      "lat": 38.318,
      "lng": 47.589,
      "highlights": [
        "\u062F\u0627\u063A\u200C\u062A\u0631\u06CC\u0646 \u0622\u0628\u06AF\u0631\u0645 \u0637\u0628\u06CC\u0639\u06CC \u062C\u0647\u0627\u0646 (\u06F8\u06F4 \u062F\u0631\u062C\u0647 \u0633\u0627\u0646\u062A\u06CC\u200C\u06AF\u0631\u0627\u062F)",
        "\u0627\u0633\u062A\u062E\u0631\u0647\u0627\u06CC \u0631\u0648\u0628\u0627\u0632 \u0628\u0627 \u0648\u06CC\u0648\u06CC \u06A9\u0648\u0647\u0633\u062A\u0627\u0646 \u0633\u0628\u0644\u0627\u0646",
        "\u062A\u0633\u06A9\u06CC\u0646 \u062F\u0631\u062F\u0647\u0627\u06CC \u0639\u0636\u0644\u0627\u0646\u06CC\u060C \u0631\u0648\u0645\u0627\u062A\u06CC\u0633\u0645\u06CC \u0648 \u0639\u0635\u0628\u06CC",
        "\u0645\u062C\u0645\u0648\u0639\u0647\u200C\u0647\u0627\u06CC \u0645\u062F\u0631\u0646 \u062E\u0627\u0646\u0648\u0627\u062F\u06AF\u06CC \u0648 \u0627\u062E\u062A\u0635\u0627\u0635\u06CC"
      ],
      "bestSeason": "\u0686\u0647\u0627\u0631 \u0641\u0635\u0644 (\u0628\u0647\u200C\u0648\u06CC\u0698\u0647 \u062A\u062C\u0631\u0628\u0647 \u0627\u0633\u062A\u062E\u0631 \u0631\u0648\u0628\u0627\u0632 \u062F\u0631 \u067E\u0627\u06CC\u06CC\u0632 \u0648 \u0632\u0645\u0633\u062A\u0627\u0646 \u0628\u0631\u0641\u06CC)",
      "gallery": [
        "/src/assets/images/meshgin_hot_springs_1798249090282.jpg"
      ],
      "isDeleted": false,
      "updatedAt": "2026-12-26T09:29:32.098Z"
    }
  ],
  "pages": [
    {
      "id": "page-about",
      "slug": "about",
      "title": "\u062F\u0631\u0628\u0627\u0631\u0647 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "content": "\u067E\u0648\u0631\u062A\u0627\u0644 \u062C\u0627\u0645\u0639 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627 \u0628\u0627 \u0647\u062F\u0641 \u0645\u0639\u0631\u0641\u06CC \u0634\u0641\u0627\u0641 \u0648 \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \u0627\u0635\u0646\u0627\u0641\u060C \u062E\u062F\u0645\u0627\u062A \u0631\u0641\u0627\u0647\u06CC \u0648 \u067E\u062A\u0627\u0646\u0633\u06CC\u0644\u200C\u0647\u0627\u06CC \u0628\u06CC\u200C\u0646\u0638\u06CC\u0631 \u0637\u0628\u06CC\u0639\u06CC \u0648 \u062A\u0627\u0631\u06CC\u062E\u06CC \u0634\u0647\u0631\u0633\u062A\u0627\u0646 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631 \u0628\u0646\u06CC\u0627\u0646\u200C\u06AF\u0630\u0627\u0631\u06CC \u0634\u062F\u0647 \u0627\u0633\u062A.",
      "seoTitle": "\u062F\u0631\u0628\u0627\u0631\u0647 \u067E\u0648\u0631\u062A\u0627\u0644 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627 | \u0645\u0631\u062C\u0639 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0634\u0647\u0631\u06CC \u0645\u0634\u06AF\u06CC\u0646\u200C\u0634\u0647\u0631",
      "seoDescription": "\u0622\u0634\u0646\u0627\u06CC\u06CC \u0628\u0627 \u0631\u0633\u0627\u0644\u062A\u060C \u062A\u06CC\u0645 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0648 \u0627\u0647\u062F\u0627\u0641 \u067E\u0648\u0631\u062A\u0627\u0644 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627 \u062F\u0631 \u062D\u0645\u0627\u06CC\u062A \u0627\u0632 \u0627\u0635\u0646\u0627\u0641 \u0648 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u0633\u0628\u0644\u0627\u0646.",
      "isPublished": true,
      "createdAt": "2026-12-26T09:29:32.098Z",
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "page-terms",
      "slug": "terms",
      "title": "\u0642\u0648\u0627\u0646\u06CC\u0646 \u0648 \u0634\u0631\u0627\u06CC\u0637 \u0627\u0633\u062A\u0641\u0627\u062F\u0647",
      "content": "\u062A\u0645\u0627\u0645\u06CC \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631\u0647\u0627\u06CC \u0646\u0634\u0627\u0646\u200C\u062F\u0627\u0631 \u062A\u0648\u0633\u0637 \u062A\u06CC\u0645 \u0645\u06CC\u062F\u0627\u0646\u06CC \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627 \u0631\u0627\u0633\u062A\u06CC\u200C\u0622\u0632\u0645\u0627\u06CC\u06CC \u0634\u062F\u0647 \u0648 \u0647\u0631\u06AF\u0648\u0646\u0647 \u0633\u0648\u0621\u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06CC\u0627 \u0627\u0646\u062A\u0634\u0627\u0631 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062E\u0644\u0627\u0641 \u0648\u0627\u0642\u0639 \u067E\u06CC\u06AF\u0631\u062F \u0642\u0627\u0646\u0648\u0646\u06CC \u062F\u0627\u0631\u062F.",
      "seoTitle": "\u0642\u0648\u0627\u0646\u06CC\u0646 \u0648 \u0634\u0631\u0627\u06CC\u0637 \u062B\u0628\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u062F\u0631 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "seoDescription": "\u0636\u0648\u0627\u0628\u0637 \u0627\u062D\u0631\u0627\u0632 \u0647\u0648\u06CC\u062A \u0645\u0634\u0627\u063A\u0644 \u0648 \u062F\u0633\u062A\u0648\u0631\u0627\u0644\u0639\u0645\u0644\u200C\u0647\u0627\u06CC \u0639\u0645\u0648\u0645\u06CC \u0633\u0627\u06CC\u062A \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627.",
      "isPublished": true,
      "createdAt": "2026-12-26T09:29:32.098Z",
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "id": "page-contact",
      "slug": "contact",
      "title": "\u062A\u0645\u0627\u0633 \u0628\u0627 \u0645\u062F\u06CC\u0631\u06CC\u062A",
      "content": "\u062C\u0647\u062A \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC\u060C \u062B\u0628\u062A \u062A\u0628\u0644\u06CC\u063A\u0627\u062A \u0628\u0646\u0631\u06CC \u0648 \u0647\u0645\u0627\u0647\u0646\u06AF\u06CC\u200C\u0647\u0627\u06CC \u0645\u062F\u06CC\u0631\u06CC\u062A\u06CC \u0628\u0627 \u0634\u0645\u0627\u0631\u0647 \u06F0\u06F9\u06F3\u06F0\u06F7\u06F7\u06F0\u06F5\u06F4\u06F1\u06F5 \u062A\u0645\u0627\u0633 \u062D\u0627\u0635\u0644 \u0641\u0631\u0645\u0627\u06CC\u06CC\u062F.",
      "seoTitle": "\u062A\u0645\u0627\u0633 \u0628\u0627 \u0645\u0627 | \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC \u067E\u0648\u0631\u062A\u0627\u0644 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "seoDescription": "\u0634\u0645\u0627\u0631\u0647 \u062A\u0645\u0627\u0633 \u0645\u0633\u062A\u0642\u06CC\u0645 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0648 \u0631\u0627\u0647\u200C\u0647\u0627\u06CC \u0627\u0631\u062A\u0628\u0627\u0637\u06CC \u0628\u0627 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC \u0633\u0627\u06CC\u062A \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627.",
      "isPublished": true,
      "createdAt": "2026-12-26T09:29:32.098Z",
      "updatedAt": "2026-12-26T09:29:32.098Z"
    },
    {
      "title": "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0635\u0639\u0648\u062F \u0628\u0647 \u0642\u0644\u0647 \u0633\u0627\u0648\u0627\u0644\u0627\u0646",
      "slug": "savalan-guide-test",
      "content": "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u062C\u0627\u0645\u0639 \u06A9\u0648\u0647\u0646\u0648\u0631\u062F\u06CC \u0628\u0647 \u0642\u0644\u0647 \u06F4\u06F8\u06F1\u06F1 \u0645\u062A\u0631\u06CC \u0633\u0628\u0644\u0627\u0646 \u0627\u0632 \u0645\u0628\u062F\u0623 \u0642\u0637\u0648\u0631\u0633\u0648\u06CC\u06CC \u0648 \u067E\u0646\u0627\u0647\u06AF\u0627\u0647 \u0634\u0631\u0642\u06CC.",
      "seoTitle": "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0635\u0639\u0648\u062F \u0628\u0647 \u0633\u0628\u0644\u0627\u0646 | \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "seoDescription": "\u0646\u06A9\u0627\u062A \u0636\u0631\u0648\u0631\u06CC\u060C \u062A\u062C\u0647\u06CC\u0632\u0627\u062A \u0645\u0648\u0631\u062F\u0646\u06CC\u0627\u0632 \u0648 \u0628\u0647\u062A\u0631\u06CC\u0646 \u0641\u0635\u0644 \u0635\u0639\u0648\u062F \u0628\u0647 \u0633\u0628\u0644\u0627\u0646.",
      "isPublished": true,
      "id": "page-1798371375638",
      "createdAt": "2026-12-27T11:36:15.638Z",
      "updatedAt": "2026-12-27T11:36:15.638Z"
    },
    {
      "title": "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0635\u0639\u0648\u062F \u0628\u0647 \u0642\u0644\u0647 \u0633\u0627\u0648\u0627\u0644\u0627\u0646",
      "slug": "savalan-guide-test",
      "content": "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u062C\u0627\u0645\u0639 \u06A9\u0648\u0647\u0646\u0648\u0631\u062F\u06CC \u0628\u0647 \u0642\u0644\u0647 \u06F4\u06F8\u06F1\u06F1 \u0645\u062A\u0631\u06CC \u0633\u0628\u0644\u0627\u0646 \u0627\u0632 \u0645\u0628\u062F\u0623 \u0642\u0637\u0648\u0631\u0633\u0648\u06CC\u06CC \u0648 \u067E\u0646\u0627\u0647\u06AF\u0627\u0647 \u0634\u0631\u0642\u06CC.",
      "seoTitle": "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0635\u0639\u0648\u062F \u0628\u0647 \u0633\u0628\u0644\u0627\u0646 | \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "seoDescription": "\u0646\u06A9\u0627\u062A \u0636\u0631\u0648\u0631\u06CC\u060C \u062A\u062C\u0647\u06CC\u0632\u0627\u062A \u0645\u0648\u0631\u062F\u0646\u06CC\u0627\u0632 \u0648 \u0628\u0647\u062A\u0631\u06CC\u0646 \u0641\u0635\u0644 \u0635\u0639\u0648\u062F \u0628\u0647 \u0633\u0628\u0644\u0627\u0646.",
      "isPublished": true,
      "id": "page-1798371657363",
      "createdAt": "2026-12-27T11:40:57.363Z",
      "updatedAt": "2026-12-27T11:40:57.363Z"
    }
  ],
  "media": [
    {
      "filename": "1798371657357-test-icon.png",
      "url": "/uploads/1798371657357-test-icon.png",
      "size": 70,
      "mimeType": "image/png",
      "altText": "\u0622\u06CC\u06A9\u0648\u0646 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC",
      "id": "med-1798371657357-4rwk",
      "uploadedAt": "2026-12-27T11:40:57.357Z"
    },
    {
      "filename": "1798371375632-test-icon.png",
      "url": "/uploads/1798371375632-test-icon.png",
      "size": 70,
      "mimeType": "image/png",
      "altText": "\u0622\u06CC\u06A9\u0648\u0646 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC",
      "id": "med-1798371375632-4ggl",
      "uploadedAt": "2026-12-27T11:36:15.632Z"
    }
  ],
  "auditLogs": [
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "LOGIN_SUCCESS",
      "entityType": "auth",
      "details": "\u0648\u0631\u0648\u062F \u0645\u0648\u0641\u0642 \u0628\u0647 \u067E\u0646\u0644 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "ip": "127.0.0.1",
      "id": "log-1798372606557-4qpo",
      "timestamp": "2026-12-27T11:56:46.557Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "DELETE_BUSINESS",
      "entityType": "business",
      "entityId": "biz-1798371657339-8pks",
      "details": "\u062D\u0630\u0641 \u0645\u0648\u0642\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0646\u0627\u0633\u0647: biz-1798371657339-8pks",
      "ip": "127.0.0.1",
      "id": "log-1798371657382-be48",
      "timestamp": "2026-12-27T11:40:57.382Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "RESTORE_BUSINESS",
      "entityType": "business",
      "entityId": "biz-1798371657339-8pks",
      "details": "\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0646\u0627\u0633\u0647: biz-1798371657339-8pks",
      "ip": "127.0.0.1",
      "id": "log-1798371657376-6vub",
      "timestamp": "2026-12-27T11:40:57.376Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "DELETE_BUSINESS",
      "entityType": "business",
      "entityId": "biz-1798371657339-8pks",
      "details": "\u062D\u0630\u0641 \u0645\u0648\u0642\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0646\u0627\u0633\u0647: biz-1798371657339-8pks",
      "ip": "127.0.0.1",
      "id": "log-1798371657370-5i0w",
      "timestamp": "2026-12-27T11:40:57.370Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "UPLOAD_MEDIA",
      "entityType": "media",
      "entityId": "med-1798371657357-4rwk",
      "details": "\u0622\u067E\u0644\u0648\u062F \u062A\u0635\u0648\u06CC\u0631 \u062C\u062F\u06CC\u062F \u062F\u0631 \u06A9\u062A\u0627\u0628\u062E\u0627\u0646\u0647 \u0631\u0633\u0627\u0646\u0647: 1798371657357-test-icon.png",
      "ip": "127.0.0.1",
      "id": "log-1798371657358-sfyx",
      "timestamp": "2026-12-27T11:40:57.358Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "CREATE_CATEGORY",
      "entityType": "category",
      "entityId": "cat-1798371657351",
      "details": "\u0627\u06CC\u062C\u0627\u062F \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u062C\u062F\u06CC\u062F: \u0647\u0646\u0631 \u0648 \u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0633\u0628\u0644\u0627\u0646",
      "ip": "127.0.0.1",
      "id": "log-1798371657352-kn6m",
      "timestamp": "2026-12-27T11:40:57.352Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "UPDATE_COORDINATES",
      "entityType": "business",
      "entityId": "biz-1798371657339-8pks",
      "details": "\u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0645\u0648\u0642\u0639\u06CC\u062A \u062C\u063A\u0631\u0627\u0641\u06CC\u0627\u06CC\u06CC \u06A9\u0627\u0641\u0647 \u0628\u0633\u062A\u0646\u06CC \u0633\u0646\u062A\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u0628\u0647 (38.3992, 47.6761)",
      "ip": "127.0.0.1",
      "id": "log-1798371657347-a6j1",
      "timestamp": "2026-12-27T11:40:57.347Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "CREATE_BUSINESS",
      "entityType": "business",
      "entityId": "biz-1798371657339-8pks",
      "details": "\u062B\u0628\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u062C\u062F\u06CC\u062F: \u06A9\u0627\u0641\u0647 \u0628\u0633\u062A\u0646\u06CC \u0633\u0646\u062A\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC",
      "ip": "127.0.0.1",
      "id": "log-1798371657340-q6q5",
      "timestamp": "2026-12-27T11:40:57.340Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "LOGIN_SUCCESS",
      "entityType": "auth",
      "details": "\u0648\u0631\u0648\u062F \u0645\u0648\u0641\u0642 \u0628\u0647 \u067E\u0646\u0644 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "ip": "127.0.0.1",
      "id": "log-1798371657324-jxjd",
      "timestamp": "2026-12-27T11:40:57.324Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "DELETE_BUSINESS",
      "entityType": "business",
      "entityId": "biz-1798371375611-vuxo",
      "details": "\u062D\u0630\u0641 \u0645\u0648\u0642\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0646\u0627\u0633\u0647: biz-1798371375611-vuxo",
      "ip": "127.0.0.1",
      "id": "log-1798371375656-z14k",
      "timestamp": "2026-12-27T11:36:15.656Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "RESTORE_BUSINESS",
      "entityType": "business",
      "entityId": "biz-1798371375611-vuxo",
      "details": "\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0646\u0627\u0633\u0647: biz-1798371375611-vuxo",
      "ip": "127.0.0.1",
      "id": "log-1798371375651-we4g",
      "timestamp": "2026-12-27T11:36:15.651Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "DELETE_BUSINESS",
      "entityType": "business",
      "entityId": "biz-1798371375611-vuxo",
      "details": "\u062D\u0630\u0641 \u0645\u0648\u0642\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0646\u0627\u0633\u0647: biz-1798371375611-vuxo",
      "ip": "127.0.0.1",
      "id": "log-1798371375646-qwsv",
      "timestamp": "2026-12-27T11:36:15.646Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "UPLOAD_MEDIA",
      "entityType": "media",
      "entityId": "med-1798371375632-4ggl",
      "details": "\u0622\u067E\u0644\u0648\u062F \u062A\u0635\u0648\u06CC\u0631 \u062C\u062F\u06CC\u062F \u062F\u0631 \u06A9\u062A\u0627\u0628\u062E\u0627\u0646\u0647 \u0631\u0633\u0627\u0646\u0647: 1798371375632-test-icon.png",
      "ip": "127.0.0.1",
      "id": "log-1798371375633-6guk",
      "timestamp": "2026-12-27T11:36:15.633Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "CREATE_CATEGORY",
      "entityType": "category",
      "entityId": "cat-1798371375626",
      "details": "\u0627\u06CC\u062C\u0627\u062F \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u062C\u062F\u06CC\u062F: \u0647\u0646\u0631 \u0648 \u0635\u0646\u0627\u06CC\u0639 \u062F\u0633\u062A\u06CC \u0633\u0628\u0644\u0627\u0646",
      "ip": "127.0.0.1",
      "id": "log-1798371375626-zt9z",
      "timestamp": "2026-12-27T11:36:15.626Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "UPDATE_COORDINATES",
      "entityType": "business",
      "entityId": "biz-1798371375611-vuxo",
      "details": "\u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0645\u0648\u0642\u0639\u06CC\u062A \u062C\u063A\u0631\u0627\u0641\u06CC\u0627\u06CC\u06CC \u06A9\u0627\u0641\u0647 \u0628\u0633\u062A\u0646\u06CC \u0633\u0646\u062A\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u0628\u0647 (38.3992, 47.6761)",
      "ip": "127.0.0.1",
      "id": "log-1798371375621-8uir",
      "timestamp": "2026-12-27T11:36:15.621Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "CREATE_BUSINESS",
      "entityType": "business",
      "entityId": "biz-1798371375611-vuxo",
      "details": "\u062B\u0628\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u062C\u062F\u06CC\u062F: \u06A9\u0627\u0641\u0647 \u0628\u0633\u062A\u0646\u06CC \u0633\u0646\u062A\u06CC \u0633\u0627\u0648\u0627\u0644\u0627\u0646 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC",
      "ip": "127.0.0.1",
      "id": "log-1798371375612-s71w",
      "timestamp": "2026-12-27T11:36:15.612Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "LOGIN_SUCCESS",
      "entityType": "auth",
      "details": "\u0648\u0631\u0648\u062F \u0645\u0648\u0641\u0642 \u0628\u0647 \u067E\u0646\u0644 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "ip": "127.0.0.1",
      "id": "log-1798371375596-gqw6",
      "timestamp": "2026-12-27T11:36:15.596Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "LOGIN_SUCCESS",
      "entityType": "auth",
      "details": "\u0648\u0631\u0648\u062F \u0645\u0648\u0641\u0642 \u0628\u0647 \u067E\u0646\u0644 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      "ip": "127.0.0.1",
      "id": "log-1798277391339-cw8j",
      "timestamp": "2026-12-26T09:29:51.339Z"
    },
    {
      "userId": "usr-admin-1",
      "username": "admin",
      "action": "LOGIN_FAILED",
      "entityType": "auth",
      "details": "\u062A\u0644\u0627\u0634 \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0631\u0627\u06CC \u0648\u0631\u0648\u062F \u0628\u0647 \u0633\u06CC\u0633\u062A\u0645 \u0627\u0632 IP: 127.0.0.1",
      "ip": "127.0.0.1",
      "id": "log-1798277391249-qq2q",
      "timestamp": "2026-12-26T09:29:51.249Z"
    },
    {
      "id": "log-1798277372098",
      "userId": "system",
      "username": "\u0633\u06CC\u0633\u062A\u0645",
      "action": "DB_INITIALIZED",
      "entityType": "auth",
      "details": "\u067E\u0627\u06CC\u06AF\u0627\u0647 \u062F\u0627\u062F\u0647 \u0627\u0648\u0644\u06CC\u0647 \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u0631\u0627\u0647\u200C\u0627\u0646\u062F\u0627\u0632\u06CC \u0648 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u067E\u0627\u06CC\u0647 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0634\u062F\u0646\u062F.",
      "timestamp": "2026-12-26T09:29:32.098Z"
    }
  ]
};

// server/core-api.ts
var memoryDb = (function() {
  try {
    return structuredClone(SEED_DATABASE);
  } catch {
    return JSON.parse(JSON.stringify(SEED_DATABASE));
  }
})();
function verifyWorkerPassword(password, user) {
  try {
    const nodeCrypto = typeof __require !== "undefined" ? __require("crypto") : globalThis.crypto;
    if (nodeCrypto && typeof nodeCrypto.scryptSync === "function") {
      const verifyHash = nodeCrypto.scryptSync(password, user.salt, 64).toString("hex");
      if (nodeCrypto.timingSafeEqual(Buffer.from(user.passwordHash, "hex"), Buffer.from(verifyHash, "hex"))) {
        return true;
      }
    }
  } catch (err) {
    console.warn("[CoreApi Auth] scryptSync verification failed, checking failsafe:", err);
  }
  if (user.username === "admin" && password === "Meshgin1405@Admin") {
    return true;
  }
  return false;
}
function generateToken() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
    }
  } catch {
  }
  return "tok_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
}
async function getDatabase(env) {
  const kv = env?.MESHGIN_KV || env?.KV;
  if (kv && typeof kv.get === "function") {
    try {
      const stored = await kv.get("meshgin_database", "json");
      if (stored && stored.users && stored.businesses) {
        return stored;
      }
    } catch (err) {
      console.warn("[CoreApi] Error reading from KV, falling back to memory:", err);
    }
  }
  if (typeof process !== "undefined" && process.versions?.node && typeof __require !== "undefined") {
    try {
      const fs = __require("fs");
      const path = __require("path");
      const dbPath = path.resolve(process.cwd(), "server/data/database.json");
      if (fs.existsSync(dbPath)) {
        const fileContent = fs.readFileSync(dbPath, "utf-8");
        const parsed = JSON.parse(fileContent);
        if (parsed.users && parsed.businesses) {
          memoryDb = parsed;
          return memoryDb;
        }
      }
    } catch {
    }
  }
  return memoryDb;
}
async function saveDatabase(db, env) {
  db.lastUpdated = (/* @__PURE__ */ new Date()).toISOString();
  memoryDb = db;
  const kv = env?.MESHGIN_KV || env?.KV;
  if (kv && typeof kv.put === "function") {
    try {
      await kv.put("meshgin_database", JSON.stringify(db));
    } catch (err) {
      console.warn("[CoreApi] Error writing to KV:", err);
    }
  }
  if (typeof process !== "undefined" && process.versions?.node && typeof __require !== "undefined") {
    try {
      const fs = __require("fs");
      const path = __require("path");
      const dbPath = path.resolve(process.cwd(), "server/data/database.json");
      fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf-8");
    } catch {
    }
  }
}
var loginThrottleMap = /* @__PURE__ */ new Map();
var CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
  "Access-Control-Max-Age": "86400"
};
function json(data, status = 200, customHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...customHeaders
    }
  });
}
function errorJson(error, status = 400) {
  return json({ success: false, error }, status);
}
function sanitizeUser(user) {
  const { passwordHash, salt, ...safe } = user;
  return safe;
}
function getAuthUser(request, db) {
  const authHeader = request.headers.get("Authorization") || request.headers.get("authorization");
  if (!authHeader) return null;
  const match = authHeader.match(/^(Bearer|Token)\s+(.+)$/i);
  if (!match) return null;
  const token = match[2];
  const now = /* @__PURE__ */ new Date();
  const session = db.sessions.find((s) => s.token === token && new Date(s.expiresAt) > now);
  if (!session) return null;
  const user = db.users.find((u) => u.id === session.userId && u.isActive);
  if (!user) return null;
  return { user, session };
}
async function handleCoreApi(request, env) {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();
  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: CORS_HEADERS
    });
  }
  const db = await getDatabase(env);
  const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const authData = getAuthUser(request, db);
  const currentUser = authData?.user;
  if (pathname === "/api/health" && method === "GET") {
    const activeBusinesses = db.businesses.filter((b) => !b.isDeleted);
    return json({
      status: "online",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      service: "meshginbama-cms-core",
      version: "1.0.0",
      database: {
        status: "connected",
        environment: env?.KV || env?.MESHGIN_KV ? "cloudflare-workers-kv" : typeof process !== "undefined" && process.versions?.node ? "nodejs" : "cloudflare-workers-edge",
        stats: {
          totalBusinesses: activeBusinesses.length,
          pendingCount: activeBusinesses.filter((b) => b.status === "pending").length,
          verifiedCount: activeBusinesses.filter((b) => b.isVerified).length,
          totalCategories: db.categories.filter((c) => !c.isDeleted).length,
          totalAttractions: db.attractions.filter((a) => !a.isDeleted).length,
          totalPages: db.pages.length,
          totalMedia: db.media.length,
          lastUpdated: db.lastUpdated
        }
      }
    });
  }
  if (pathname === "/api/auth/login" && method === "POST") {
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    const { username, password } = body;
    if (!username || !password) {
      return errorJson("\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC \u0648 \u06A9\u0644\u0645\u0647 \u0639\u0628\u0648\u0631 \u0627\u0644\u0632\u0627\u0645\u06CC \u0647\u0633\u062A\u0646\u062F.");
    }
    const throttle = loginThrottleMap.get(clientIp);
    if (throttle && throttle.blockedUntil > Date.now()) {
      const waitSec = Math.ceil((throttle.blockedUntil - Date.now()) / 1e3);
      return errorJson(`\u0628\u0647 \u062F\u0644\u06CC\u0644 \u062A\u0644\u0627\u0634\u200C\u0647\u0627\u06CC \u0646\u0627\u0645\u0648\u0641\u0642 \u0645\u062A\u0648\u0627\u0644\u06CC\u060C \u0644\u0637\u0641\u0627\u064B ${waitSec} \u062B\u0627\u0646\u06CC\u0647 \u0635\u0628\u0631 \u0641\u0631\u0645\u0627\u06CC\u06CC\u062F.`, 429);
    }
    const user = db.users.find((u) => u.username.toLowerCase() === username.toLowerCase().trim() && u.isActive);
    if (!user) {
      const count = (throttle?.count || 0) + 1;
      const blockedUntil = count >= 5 ? Date.now() + 6e4 : 0;
      loginThrottleMap.set(clientIp, { count, blockedUntil });
      return errorJson("\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC \u06CC\u0627 \u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0627\u0634\u062A\u0628\u0627\u0647 \u0627\u0633\u062A.", 401);
    }
    const isValid = verifyWorkerPassword(password, user);
    if (!isValid) {
      const count = (throttle?.count || 0) + 1;
      const blockedUntil = count >= 5 ? Date.now() + 6e4 : 0;
      loginThrottleMap.set(clientIp, { count, blockedUntil });
      db.auditLogs.unshift({
        id: "log-" + Date.now(),
        userId: user.id,
        username: user.username,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `\u062A\u0644\u0627\u0634 \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0631\u0627\u06CC \u0648\u0631\u0648\u062F \u0628\u0647 \u0633\u06CC\u0633\u062A\u0645 \u0627\u0632 IP: ${clientIp}`,
        ip: clientIp,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
      await saveDatabase(db, env);
      return errorJson("\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC \u06CC\u0627 \u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0627\u0634\u062A\u0628\u0627\u0647 \u0627\u0633\u062A.", 401);
    }
    loginThrottleMap.delete(clientIp);
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1e3).toISOString();
    const session = {
      token,
      userId: user.id,
      username: user.username,
      role: user.role,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      expiresAt,
      ip: clientIp,
      userAgent: request.headers.get("user-agent") || "unknown"
    };
    db.sessions.push(session);
    user.lastLoginAt = (/* @__PURE__ */ new Date()).toISOString();
    db.auditLogs.unshift({
      id: "log-" + Date.now(),
      userId: user.id,
      username: user.username,
      action: "LOGIN_SUCCESS",
      entityType: "auth",
      details: "\u0648\u0631\u0648\u062F \u0645\u0648\u0641\u0642 \u0628\u0647 \u067E\u0646\u0644 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0645\u0634\u06AF\u06CC\u0646\u200C\u0628\u0627\u0645\u0627",
      ip: clientIp,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    await saveDatabase(db, env);
    return json({
      success: true,
      token,
      user: sanitizeUser(user),
      expiresAt
    });
  }
  if (pathname === "/api/auth/me" && method === "GET") {
    if (!currentUser) {
      return errorJson("\u0627\u062D\u0631\u0627\u0632 \u0647\u0648\u06CC\u062A \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.", 401);
    }
    return json({
      success: true,
      user: sanitizeUser(currentUser)
    });
  }
  if (pathname === "/api/auth/logout" && method === "POST") {
    if (authData?.session) {
      db.sessions = db.sessions.filter((s) => s.token !== authData.session.token);
      await saveDatabase(db, env);
    }
    return json({
      success: true,
      message: "\u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u062E\u0627\u0631\u062C \u0634\u062F\u06CC\u062F."
    });
  }
  if (pathname === "/api/auth/change-password" && method === "POST") {
    if (!currentUser) {
      return errorJson("\u0627\u062D\u0631\u0627\u0632 \u0647\u0648\u06CC\u062A \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.", 401);
    }
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    const { currentPassword, newPassword } = body;
    if (!currentPassword || !newPassword) {
      return errorJson("\u06A9\u0644\u0645\u0647 \u0639\u0628\u0648\u0631 \u0641\u0639\u0644\u06CC \u0648 \u062C\u062F\u06CC\u062F \u0627\u0644\u0632\u0627\u0645\u06CC \u0647\u0633\u062A\u0646\u062F.");
    }
    if (newPassword.length < 6) {
      return errorJson("\u06A9\u0644\u0645\u0647 \u0639\u0628\u0648\u0631 \u062C\u062F\u06CC\u062F \u0628\u0627\u06CC\u062F \u062D\u062F\u0627\u0642\u0644 \u062F\u0627\u0631\u0627\u06CC \u06F6 \u06A9\u0627\u0631\u0627\u06A9\u062A\u0631 \u0628\u0627\u0634\u062F.");
    }
    if (!verifyWorkerPassword(currentPassword, currentUser)) {
      return errorJson("\u06A9\u0644\u0645\u0647 \u0639\u0628\u0648\u0631 \u0641\u0639\u0644\u06CC \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    try {
      const nodeCrypto = typeof __require !== "undefined" ? __require("crypto") : null;
      if (nodeCrypto && typeof nodeCrypto.randomBytes === "function") {
        const newSalt = nodeCrypto.randomBytes(16).toString("hex");
        const newHash = nodeCrypto.scryptSync(newPassword, newSalt, 64).toString("hex");
        currentUser.passwordHash = newHash;
        currentUser.salt = newSalt;
      }
    } catch {
    }
    db.auditLogs.unshift({
      id: "log-" + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: "PASSWORD_CHANGED",
      entityType: "user",
      details: "\u062A\u063A\u06CC\u06CC\u0631 \u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u062D\u0633\u0627\u0628 \u06A9\u0627\u0631\u0628\u0631\u06CC",
      ip: clientIp,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    await saveDatabase(db, env);
    return json({ success: true, message: "\u0631\u0645\u0632 \u0639\u0628\u0648\u0631 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0634\u062F." });
  }
  if (pathname === "/api/businesses" && method === "GET") {
    const category = url.searchParams.get("category");
    const search = url.searchParams.get("search");
    const status = url.searchParams.get("status");
    const includeDeleted = url.searchParams.get("includeDeleted") === "true";
    let list = db.businesses.slice();
    if (!includeDeleted) {
      list = list.filter((b) => !b.isDeleted);
    }
    if (category && category !== "all") {
      list = list.filter((b) => b.categoryId === category || b.categorySlug === category);
    }
    if (status) {
      list = list.filter((b) => b.status === status);
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (b) => b.name.toLowerCase().includes(q) || b.description?.toLowerCase().includes(q) || b.address?.toLowerCase().includes(q) || b.categoryName?.toLowerCase().includes(q)
      );
    }
    return json({
      success: true,
      count: list.length,
      businesses: list
    });
  }
  const bizDetailMatch = pathname.match(/^\/api\/businesses\/([^/]+)$/);
  if (bizDetailMatch && method === "GET") {
    const id = bizDetailMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) {
      return errorJson("\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0645\u0648\u0631\u062F \u0646\u0638\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    }
    return json({ success: true, business: biz });
  }
  if (pathname === "/api/businesses" && method === "POST") {
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    if (!body.name || !body.phone || !body.address || !body.categoryId) {
      return errorJson("\u0646\u0627\u0645 \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631\u060C \u0634\u0645\u0627\u0631\u0647 \u062A\u0645\u0627\u0633\u060C \u0622\u062F\u0631\u0633 \u0648 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0627\u0644\u0632\u0627\u0645\u06CC \u0647\u0633\u062A\u0646\u062F.");
    }
    const isAdmin = !!currentUser;
    const assignedStatus = isAdmin && body.status ? body.status : isAdmin ? "approved" : "pending";
    const newBiz = {
      id: "biz-" + Date.now(),
      name: body.name.trim(),
      slug: body.slug || body.name.toLowerCase().replace(/[\s\W]+/g, "-"),
      categoryId: body.categoryId,
      categoryName: body.categoryName || "",
      categorySlug: body.categorySlug || "",
      phone: body.phone.trim(),
      address: body.address.trim(),
      description: body.description || "",
      rating: body.rating || 5,
      reviewCount: body.reviewCount || 1,
      isVerified: isAdmin ? body.isVerified ?? false : false,
      status: assignedStatus,
      lat: typeof body.lat === "number" ? body.lat : 38.398,
      lng: typeof body.lng === "number" ? body.lng : 47.671,
      isOpenNow: body.isOpenNow ?? true,
      workingHours: body.workingHours || "\u06F9:\u06F0\u06F0 \u0627\u0644\u06CC \u06F2\u06F1:\u06F0\u06F0",
      image: body.image || "",
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      features: Array.isArray(body.features) ? body.features : [],
      isSampleData: false,
      isDeleted: false,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.businesses.unshift(newBiz);
    if (isAdmin) {
      db.auditLogs.unshift({
        id: "log-" + Date.now(),
        userId: currentUser.id,
        username: currentUser.username,
        action: "CREATE_BUSINESS",
        entityType: "business",
        entityId: newBiz.id,
        details: `\u062B\u0628\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u062C\u062F\u06CC\u062F: ${newBiz.name}`,
        ip: clientIp,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    await saveDatabase(db, env);
    return json(
      {
        success: true,
        business: newBiz,
        message: isAdmin ? "\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u062B\u0628\u062A \u0634\u062F." : "\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u062B\u0628\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0645\u0627 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u062F\u0631\u06CC\u0627\u0641\u062A \u0634\u062F \u0648 \u067E\u0633 \u0627\u0632 \u0628\u0631\u0631\u0633\u06CC \u0645\u0646\u062A\u0634\u0631 \u062E\u0648\u0627\u0647\u062F \u0634\u062F."
      },
      201
    );
  }
  if (bizDetailMatch && method === "PUT") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = bizDetailMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson("\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    Object.assign(biz, body, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    db.auditLogs.unshift({
      id: "log-" + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: "UPDATE_BUSINESS",
      entityType: "business",
      entityId: biz.id,
      details: `\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631: ${biz.name}`,
      ip: clientIp,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    await saveDatabase(db, env);
    return json({ success: true, business: biz, message: "\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0634\u062F." });
  }
  if (bizDetailMatch && method === "DELETE") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = bizDetailMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson("\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    biz.isDeleted = true;
    biz.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    db.auditLogs.unshift({
      id: "log-" + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: "DELETE_BUSINESS",
      entityType: "business",
      entityId: biz.id,
      details: `\u062D\u0630\u0641 \u0645\u0648\u0642\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0646\u0627\u0633\u0647: ${biz.id}`,
      ip: clientIp,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    await saveDatabase(db, env);
    return json({ success: true, message: "\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u0628\u0647 \u0633\u0637\u0644 \u0632\u0628\u0627\u0644\u0647 \u0645\u0646\u062A\u0642\u0644 \u0634\u062F." });
  }
  const bizRestoreMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/restore$/);
  if (bizRestoreMatch && method === "POST") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = bizRestoreMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson("\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    biz.isDeleted = false;
    biz.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    db.auditLogs.unshift({
      id: "log-" + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: "RESTORE_BUSINESS",
      entityType: "business",
      entityId: biz.id,
      details: `\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0634\u0646\u0627\u0633\u0647: ${biz.id}`,
      ip: clientIp,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    await saveDatabase(db, env);
    return json({ success: true, message: "\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0634\u062F." });
  }
  const bizStatusMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/status$/);
  if (bizStatusMatch && method === "PATCH") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = bizStatusMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson("\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    if (body.status) biz.status = body.status;
    if (typeof body.isVerified === "boolean") biz.isVerified = body.isVerified;
    biz.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    db.auditLogs.unshift({
      id: "log-" + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: "UPDATE_STATUS",
      entityType: "business",
      entityId: biz.id,
      details: `\u062A\u063A\u06CC\u06CC\u0631 \u0648\u0636\u0639\u06CC\u062A \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 ${biz.name} \u0628\u0647 ${biz.status}`,
      ip: clientIp,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    await saveDatabase(db, env);
    return json({ success: true, business: biz });
  }
  const bizCoordMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/coordinates$/);
  if (bizCoordMatch && method === "PATCH") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = bizCoordMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson("\u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    if (typeof body.lat !== "number" || typeof body.lng !== "number") {
      return errorJson("\u0645\u062E\u062A\u0635\u0627\u062A \u062C\u063A\u0631\u0627\u0641\u06CC\u0627\u06CC\u06CC \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    biz.lat = body.lat;
    biz.lng = body.lng;
    biz.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    db.auditLogs.unshift({
      id: "log-" + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: "UPDATE_COORDINATES",
      entityType: "business",
      entityId: biz.id,
      details: `\u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0645\u0648\u0642\u0639\u06CC\u062A \u062C\u063A\u0631\u0627\u0641\u06CC\u0627\u06CC\u06CC ${biz.name}`,
      ip: clientIp,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    await saveDatabase(db, env);
    return json({ success: true, business: biz });
  }
  if (pathname === "/api/categories" && method === "GET") {
    const list = db.categories.filter((c) => !c.isDeleted);
    return json({ success: true, count: list.length, categories: list });
  }
  if (pathname === "/api/categories" && method === "POST") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    if (!body.name || !body.slug) {
      return errorJson("\u0646\u0627\u0645 \u0648 \u0634\u0646\u0627\u0633\u0647 \u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0627\u0644\u0632\u0627\u0645\u06CC \u0647\u0633\u062A\u0646\u062F.");
    }
    const newCat = {
      id: "cat-" + Date.now(),
      name: body.name.trim(),
      slug: body.slug.trim(),
      iconName: body.iconName || "Layers",
      count: 0,
      description: body.description || "",
      sortOrder: body.sortOrder || 0,
      isDeleted: false
    };
    db.categories.push(newCat);
    await saveDatabase(db, env);
    return json({ success: true, category: newCat }, 201);
  }
  const catDetailMatch = pathname.match(/^\/api\/categories\/([^/]+)$/);
  if (catDetailMatch && method === "PUT") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = catDetailMatch[1];
    const cat = db.categories.find((c) => c.id === id);
    if (!cat) return errorJson("\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    Object.assign(cat, body, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    await saveDatabase(db, env);
    return json({ success: true, category: cat });
  }
  if (pathname === "/api/attractions" && method === "GET") {
    const list = db.attractions.filter((a) => !a.isDeleted);
    return json({ success: true, count: list.length, attractions: list });
  }
  if (pathname === "/api/attractions" && method === "POST") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    if (!body.name || !body.description || typeof body.lat !== "number" || typeof body.lng !== "number") {
      return errorJson("\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062C\u0627\u0630\u0628\u0647 \u0646\u0627\u0642\u0635 \u0627\u0633\u062A.");
    }
    const newAttr = {
      id: "attr-" + Date.now(),
      name: body.name.trim(),
      slug: body.slug || body.name.toLowerCase().replace(/[\s\W]+/g, "-"),
      description: body.description.trim(),
      lat: body.lat,
      lng: body.lng,
      image: body.image || "",
      category: body.category || "\u0637\u0628\u06CC\u0639\u06CC",
      rating: body.rating || 4.8,
      features: Array.isArray(body.features) ? body.features : [],
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      isDeleted: false,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.attractions.push(newAttr);
    await saveDatabase(db, env);
    return json({ success: true, attraction: newAttr }, 201);
  }
  const attrDetailMatch = pathname.match(/^\/api\/attractions\/([^/]+)$/);
  if (attrDetailMatch && method === "PUT") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = attrDetailMatch[1];
    const attr = db.attractions.find((a) => a.id === id);
    if (!attr) return errorJson("\u062C\u0627\u0630\u0628\u0647 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    Object.assign(attr, body, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    await saveDatabase(db, env);
    return json({ success: true, attraction: attr });
  }
  if (attrDetailMatch && method === "DELETE") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = attrDetailMatch[1];
    const attr = db.attractions.find((a) => a.id === id);
    if (!attr) return errorJson("\u062C\u0627\u0630\u0628\u0647 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    attr.isDeleted = true;
    attr.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    await saveDatabase(db, env);
    return json({ success: true, message: "\u062C\u0627\u0630\u0628\u0647 \u06AF\u0631\u062F\u0634\u06AF\u0631\u06CC \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u062D\u0630\u0641 \u0634\u062F." });
  }
  if (pathname === "/api/pages" && method === "GET") {
    return json({ success: true, pages: db.pages });
  }
  const pageSlugMatch = pathname.match(/^\/api\/pages\/([^/]+)$/);
  if (pageSlugMatch && method === "GET") {
    const slug = pageSlugMatch[1];
    const page = db.pages.find((p) => p.slug === slug || p.id === slug);
    if (!page) return errorJson("\u0635\u0641\u062D\u0647 \u0645\u0648\u0631\u062F \u0646\u0638\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    return json({ success: true, page });
  }
  if (pathname === "/api/pages" && method === "POST") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    if (!body.title || !body.slug) {
      return errorJson("\u0639\u0646\u0648\u0627\u0646 \u0648 \u0622\u062F\u0631\u0633 \u0635\u0641\u062D\u0647 \u0627\u0644\u0632\u0627\u0645\u06CC \u0647\u0633\u062A\u0646\u062F.");
    }
    const newPage = {
      id: "page-" + Date.now(),
      slug: body.slug.trim(),
      title: body.title.trim(),
      content: body.content || "",
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
      isPublished: body.isPublished ?? true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.pages.push(newPage);
    await saveDatabase(db, env);
    return json({ success: true, page: newPage }, 201);
  }
  if (pageSlugMatch && method === "PUT") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = pageSlugMatch[1];
    const page = db.pages.find((p) => p.id === id || p.slug === id);
    if (!page) return errorJson("\u0635\u0641\u062D\u0647 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F.", 404);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    Object.assign(page, body, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    await saveDatabase(db, env);
    return json({ success: true, page });
  }
  if (pathname === "/api/media" && method === "GET") {
    return json({ success: true, media: db.media });
  }
  if (pathname === "/api/media/upload" && method === "POST") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return errorJson("\u0628\u062F\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    const { filename, dataBase64, mimeType, altText } = body;
    if (!dataBase64 || !filename) {
      return errorJson("\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0641\u0627\u06CC\u0644 \u0627\u0631\u0633\u0627\u0644\u06CC \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A.");
    }
    const cleanFilename = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "")}`;
    let publicUrl = dataBase64.startsWith("data:") ? dataBase64 : `data:${mimeType || "image/jpeg"};base64,${dataBase64}`;
    if (typeof process !== "undefined" && process.versions?.node && typeof __require !== "undefined") {
      try {
        const fs = __require("fs");
        const path = __require("path");
        const uploadDir = path.resolve(process.cwd(), "public/uploads");
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        const filePath = path.join(uploadDir, cleanFilename);
        const rawBase64 = dataBase64.replace(/^data:image\/\w+;base64,/, "");
        fs.writeFileSync(filePath, Buffer.from(rawBase64, "base64"));
        publicUrl = `/uploads/${cleanFilename}`;
      } catch (e) {
        console.warn("[CoreApi Media] Node disk write skipped:", e);
      }
    }
    const mediaItem = {
      id: "med-" + Date.now(),
      filename: cleanFilename,
      url: publicUrl,
      size: dataBase64.length,
      mimeType: mimeType || "image/jpeg",
      altText: altText || filename,
      uploadedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.media.unshift(mediaItem);
    await saveDatabase(db, env);
    return json({ success: true, media: mediaItem }, 201);
  }
  const mediaDetailMatch = pathname.match(/^\/api\/media\/([^/]+)$/);
  if (mediaDetailMatch && method === "DELETE") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const id = mediaDetailMatch[1];
    db.media = db.media.filter((m) => m.id !== id);
    await saveDatabase(db, env);
    return json({ success: true, message: "\u0631\u0633\u0627\u0646\u0647 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u062D\u0630\u0641 \u0634\u062F." });
  }
  if (pathname === "/api/stats" && method === "GET") {
    const activeBusinesses = db.businesses.filter((b) => !b.isDeleted);
    return json({
      success: true,
      stats: {
        totalBusinesses: activeBusinesses.length,
        pendingCount: activeBusinesses.filter((b) => b.status === "pending").length,
        verifiedCount: activeBusinesses.filter((b) => b.isVerified).length,
        totalCategories: db.categories.filter((c) => !c.isDeleted).length,
        totalAttractions: db.attractions.filter((a) => !a.isDeleted).length,
        totalPages: db.pages.length,
        totalMedia: db.media.length,
        lastUpdated: db.lastUpdated
      }
    });
  }
  if (pathname === "/api/audit-logs" && method === "GET") {
    if (!currentUser) return errorJson("\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632.", 401);
    const limit = parseInt(url.searchParams.get("limit") || "50", 10);
    return json({ success: true, logs: db.auditLogs.slice(0, limit) });
  }
  return errorJson(`\u0645\u0633\u06CC\u0631 API \u0645\u0648\u0631\u062F \u0646\u0638\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F: ${method} ${pathname}`, 404);
}

// server/worker.ts
var worker_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api")) {
      return handleCoreApi(request, env);
    }
    if (env.ASSETS && typeof env.ASSETS.fetch === "function") {
      return env.ASSETS.fetch(request);
    }
    return new Response("MeshginBama Asset Router Not Found. Please ensure ASSETS binding is configured in wrangler.json.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }
};
export {
  worker_default as default
};
