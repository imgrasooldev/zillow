import '../../domain/entities/listing.dart';

/// Maps the API's JSON to the domain entity. Money and sizes arrive as strings (exact decimals).
Listing listingFromJson(Map<String, dynamic> json) {
  final price = json['price'] as Map<String, dynamic>;
  final size = json['size'] as Map<String, dynamic>;
  double number(Object? v) => double.tryParse('$v') ?? 0;
  return Listing(
    id: json['id'] as String,
    country: json['country'] as String,
    city: json['city'] as String,
    areaName: json['area_name'] as String,
    purpose: json['purpose'] as String,
    propertyType: json['property_type'] as String,
    title: json['title'] as String,
    priceAmount: number(price['amount']),
    currency: price['currency'] as String,
    sizeSqft: number(size['sqft']),
    sizeSqm: number(size['sqm']),
    sizeMarla: number(size['marla']),
    bedrooms: json['bedrooms'] as int,
    bathrooms: json['bathrooms'] as int,
  );
}
