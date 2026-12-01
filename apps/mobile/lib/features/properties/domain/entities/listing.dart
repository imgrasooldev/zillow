/// One property ad, as the app uses it (independent of the API format).
class Listing {
  const Listing({
    required this.id,
    required this.country,
    required this.city,
    required this.areaName,
    required this.purpose,
    required this.propertyType,
    required this.title,
    required this.priceAmount,
    required this.currency,
    required this.sizeSqft,
    required this.sizeSqm,
    required this.sizeMarla,
    required this.bedrooms,
    required this.bathrooms,
  });

  final String id;
  final String country;
  final String city;
  final String areaName;
  final String purpose;
  final String propertyType;
  final String title;
  final double priceAmount;
  final String currency;
  final double sizeSqft;
  final double sizeSqm;
  final double sizeMarla;
  final int bedrooms;
  final int bathrooms;

  bool get isRent => purpose == 'rent';
  bool get isPlot => propertyType == 'plot';
}
