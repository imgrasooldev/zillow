import '../../../../core/network/api_client.dart';
import '../../domain/entities/listing.dart';
import '../../domain/repositories/listing_repository.dart';
import '../models/listing_dto.dart';

class ApiListingRepository implements ListingRepository {
  ApiListingRepository(this._client);

  final ApiClient _client;

  @override
  Future<List<Listing>> search({
    required String country,
    String? purpose,
    String? type,
  }) async {
    final body = await _client.getJson(
      '/listings',
      query: {
        'country': country,
        'purpose': purpose,
        'type': type,
        'limit': 30,
      },
    );
    final items = (body['items'] as List<dynamic>? ?? const []);
    return items
        .map((e) => listingFromJson(e as Map<String, dynamic>))
        .toList();
  }

  @override
  Future<Listing> get(String id) async =>
      listingFromJson(await _client.getJson('/listings/$id'));
}
