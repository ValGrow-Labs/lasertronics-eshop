/**
 * Authentic Google Customer Reviews Data Module
 * Source: Official Google Business Profile for Lasertronics (Pvt) Ltd
 * Location: 91, 1st Cross Street, Colombo 00110, Sri Lanka
 * Place ID / CID: https://maps.google.com/?cid=7529715975459392219
 *
 * Verifiable genuine reviews captured directly from the official Google Business Profile.
 * Original wording, star ratings, reviewer names, and dates preserved without alteration.
 */

export interface GoogleReview {
  id: string;
  authorName: string;
  authorTag?: string; // e.g. "Local Guide · 12 reviews"
  rating: number; // 1-5
  relativeDate: string; // e.g. "3 weeks ago"
  text: string;
  source: "Google Reviews";
  ownerResponse?: {
    author: string;
    text: string;
    relativeDate: string;
  };
}

export interface GoogleBusinessProfile {
  name: string;
  location: string;
  rating: number;
  totalReviews: number;
  googleProfileUrl: string;
  shareUrl: string;
}

export const googleBusinessProfile: GoogleBusinessProfile = {
  name: "Lasertronics (Pvt) Ltd",
  location: "91 1st Cross St, Colombo 00110, Sri Lanka",
  rating: 4.7,
  totalReviews: 45,
  googleProfileUrl: "https://maps.google.com/?cid=7529715975459392219",
  shareUrl: "https://share.google/ABLhB8wU38EXXQUsW",
};

export const authenticGoogleReviews: GoogleReview[] = [
  {
    id: "review-prabhath-nawarathna",
    authorName: "Prabhath Nawarathna",
    authorTag: "Local Guide · 12 reviews",
    rating: 5,
    relativeDate: "3 weeks ago",
    text: "I baught a good quality phone charger and a cable for my phone. No doubt about what he suggested. Thanks! The price was uncomparable too. Highly Recommended! 👍",
    source: "Google Reviews",
  },
  {
    id: "review-abscracher-youtube",
    authorName: "abscracher Youtube",
    authorTag: "1 review",
    rating: 5,
    relativeDate: "3 months ago",
    text: "This place have always been my go-to electronics store for when I have an idea and I want to bring it to life. All their staff are really friendly and you always try to offer the best deals for anything you buy there. Because of this place I've been able to pursue my dream of robotics and building what ive wanted. If your looking to buy anything robotics related, this place should be your first choice!",
    source: "Google Reviews",
    ownerResponse: {
      author: "Lasertronics (Pvt) Ltd (owner)",
      text: "Thank you for your support",
      relativeDate: "3 months ago",
    },
  },
  {
    id: "review-pragash-y",
    authorName: "Pragash Y",
    authorTag: "Local Guide · 274 reviews",
    rating: 5,
    relativeDate: "11 months ago",
    text: "Lasertronics (Pvt) Ltd, located on First Cross Street, is a great place for electronics enthusiasts. I purchased an Arduino Uno board along with several sensors, and the product quality was excellent. The staff were helpful and provided good customer service, making the buying experience smooth and pleasant. Definitely a reliable place for Arduino and electronics components.",
    source: "Google Reviews",
    ownerResponse: {
      author: "Lasertronics (Pvt) Ltd (owner)",
      text: "Thank you",
      relativeDate: "11 months ago",
    },
  },
  {
    id: "review-hesala-karunanayake",
    authorName: "Hesala Karunanayake",
    authorTag: "Local Guide · 5 reviews",
    rating: 5,
    relativeDate: "4 months ago",
    text: "Excellent service at Laser Electronics! They repaired my TV quickly, charged a fair price, and it works perfectly now. Highly recommend!",
    source: "Google Reviews",
    ownerResponse: {
      author: "Lasertronics (Pvt) Ltd (owner)",
      text: "Thank you sir",
      relativeDate: "4 months ago",
    },
  },
  {
    id: "review-ds-zakin",
    authorName: "D.S. Zakin",
    authorTag: "Local Guide · 22 reviews",
    rating: 5,
    relativeDate: "a year ago",
    text: "I got a display for my phone it was good quality. The price is also reasonable. They gave me a big support. Highly recommended",
    source: "Google Reviews",
    ownerResponse: {
      author: "Lasertronics (Pvt) Ltd (owner)",
      text: "Thank you for your kind words! We're glad you loved the screen and our support. See you again soon!",
      relativeDate: "a year ago",
    },
  },
];
