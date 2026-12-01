import '../entities/listing.dart';

/// Port for loading listings. The data layer provides the implementation.
abstract interface class ListingRepository {
  Future<List<Listing>> search({
    required String country,
    String? purpose,
    String? type,
  });

  Future<Listing> get(String id);
}
