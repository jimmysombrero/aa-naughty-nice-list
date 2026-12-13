A self subscribe event looks like:
{
  "displayName": "Karole",
  "providerId": "934563409",
  "tier": "1000",
  "amount": 1,
  "avatar": "https://cdn.streamelements.com/assets/dashboard/my-overlays/overlay-default-preview-2.jpg",
  "name": "karole",
  "_id": "6b1e1bcc674f1f9f36961f55",
  "sessionTop": false,
  "type": "subscriber",
  "originalEventName": "subscriber-latest"
}

A gift sub to a specific user looks like:
{
  "displayName": "Thekla",
  "providerId": "934563409",
  "tier": "1000",
  "amount": 1,
  "avatar": "https://cdn.streamelements.com/assets/dashboard/my-overlays/overlay-default-preview-2.jpg",
  "sender": "thekla",
  "gifted": true,
  "name": "thekla",
  "_id": "6b1e1c3f2860410d3d8792bf",
  "sessionTop": false,
  "type": "subscriber",
  "originalEventName": "subscriber-latest"
}

A community gift to a random user looks like:
{
  "name": "loree",
  "sender": "loree",
  "displayName": "loree",
  "amount": 10,
  "message": "",
  "bulkGifted": true,
  "type": "subscriber",
  "activity": {
    "channel": "67ab8b465969de1a4f9851de",
    "provider": "twitch",
    "type": "communityGiftPurchase",
    "activityGroup": "1797136285312",
    "createdAt": "2026-12-13T04:31:25.312Z",
    "isMock": true,
    "data": {
      "username": "loree",
      "displayName": "Loree",
      "providerId": "934563409",
      "amount": 10,
      "avatar": "https://cdn.streamelements.com/assets/dashboard/my-overlays/overlay-default-preview-2.jpg"
    },
    "updatedAt": "2026-12-13T04:31:25.342Z",
    "_id": "6b1e1f9d2860410d3d87b7dd",
    "activityId": "6b1e1f9d2860410d3d87b7dd",
    "sessionEventsCount": 1
  },
  "originalEventName": "subscriber-latest"
}

a bulk community gift produces two events
{
  "name": "ralina",
  "sender": "ralina",
  "displayName": "ralina",
  "amount": 10,
  "message": "",
  "bulkGifted": true,
  "type": "subscriber",
  "activity": {
    "channel": "67ab8b465969de1a4f9851de",
    "provider": "twitch",
    "type": "communityGiftPurchase",
    "activityGroup": "1797136338859",
    "createdAt": "2026-12-13T04:32:18.859Z",
    "isMock": true,
    "data": {
      "username": "ralina",
      "displayName": "Ralina",
      "providerId": "934563409",
      "amount": 10,
      "avatar": "https://cdn.streamelements.com/assets/dashboard/my-overlays/overlay-default-preview-2.jpg"
    },
    "updatedAt": "2026-12-13T04:32:18.915Z",
    "_id": "6b1e1fd2197786781c0a54ad",
    "activityId": "6b1e1fd2197786781c0a54ad",
    "sessionEventsCount": 1
  },
  "originalEventName": "subscriber-latest"
}

and

{
  "displayName": "Tally",
  "providerId": "934563409",
  "tier": "1000",
  "amount": 1,
  "message": "Do not fear a man that spams 1000 memes, instead fear a man that spams a meme 1000 times",
  "avatar": "https://cdn.streamelements.com/assets/dashboard/my-overlays/overlay-default-preview-2.jpg",
  "sender": "ralina",
  "gifted": true,
  "name": "tally",
  "_id": "6b1e1fd32860410d3d87ba62",
  "sessionTop": false,
  "type": "subscriber",
  "originalEventName": "subscriber-latest",
  "isCommunityGift": true,
  "playedAsCommunityGift": false
}

A prime subscription event looks like:
{
  "displayName": "Maurizia",
  "providerId": "934563409",
  "tier": "prime",
  "amount": 1,
  "message": "Born too late to explore the Earth, born too early to explore the universe, born perfectly to explore dank memes",
  "avatar": "https://cdn.streamelements.com/assets/dashboard/my-overlays/overlay-default-preview-2.jpg",
  "gifted": false,
  "name": "maurizia",
  "_id": "6b1e2fdd674f1f9f3696f0fb",
  "sessionTop": false,
  "type": "subscriber",
  "originalEventName": "subscriber-latest"
}

Not every field is documented and you should not trust undocumented fields as they may change unexpectedly.  The documented fields are the following
Event details.  these are all "subsciber-latest" events

obj.detail.event provides information about event details. It contains a few keys. For -latest events it is:
Field 	Description
name 	User who triggered the action
amount 	Amount of action
message 	Message attached to sub
gifted 	If this is a gift event for viewer
sender 	If it was a gift, a gifter (for community and single gifts)
bulkGifted 	If it is INITIAL event of community gift (${event.sender} gifted ${event.amount} subs to community)
isCommunityGift 	If it is one of community gifts train (${event.sender} gifted ${event.name} a sub as part of random giveaway!)
playedAsCommunityGift 	If the event was played as part of “cumulative sub bomb alert”

There is also userCurrency for donations, you can use it (if initialized by let userCurrency;). For example: userCurrency.symbol

