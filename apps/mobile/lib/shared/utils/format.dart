import '../../features/properties/domain/entities/listing.dart';

String _trim(double n) =>
    n.toStringAsFixed(2).replaceFirst(RegExp(r'\.?0+$'), '');

/// Short price: PKR uses Crore / Lakh, others use K / M. Rent shows per year or month.
String formatPrice(Listing l) {
  final v = l.priceAmount;
  final String text;
  if (l.currency == 'PKR' && v >= 1e7) {
    text = '${_trim(v / 1e7)} Cr';
  } else if (l.currency == 'PKR' && v >= 1e5) {
    text = '${_trim(v / 1e5)} Lakh';
  } else if (v >= 1e6) {
    text = '${_trim(v / 1e6)}M';
  } else if (v >= 1e3) {
    text = '${_trim(v / 1e3)}K';
  } else {
    text = _trim(v);
  }
  final prefix = l.currency == 'USD' ? r'$' : '${l.currency} ';
  final suffix = l.isRent
      ? (['AED', 'SAR'].contains(l.currency) ? ' / yr' : ' / mo')
      : '';
  return '$prefix$text$suffix';
}

/// Size in the country's usual unit: Marla / Kanal in Pakistan, sqm in KSA, sqft elsewhere.
String formatSize(Listing l) {
  if (l.country == 'pk' && l.propertyType != 'apartment') {
    return l.sizeMarla >= 20
        ? '${_trim(l.sizeMarla / 20)} Kanal'
        : '${_trim(l.sizeMarla)} Marla';
  }
  if (l.country == 'sa') return '${l.sizeSqm.round()} sqm';
  return '${l.sizeSqft.round()} sqft';
}
