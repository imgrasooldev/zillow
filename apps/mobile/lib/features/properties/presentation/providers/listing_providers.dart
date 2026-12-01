import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/network/api_client.dart';
import '../../data/repositories/api_listing_repository.dart';
import '../../domain/entities/listing.dart';
import '../../domain/repositories/listing_repository.dart';

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

/// Override this in tests with a fake repository.
final listingRepositoryProvider = Provider<ListingRepository>(
  (ref) => ApiListingRepository(ref.watch(apiClientProvider)),
);

class CountryNotifier extends Notifier<String> {
  @override
  String build() => 'pk';

  void select(String country) => state = country;
}

final countryProvider = NotifierProvider<CountryNotifier, String>(
  CountryNotifier.new,
);

final listingsProvider = FutureProvider<List<Listing>>((ref) {
  final country = ref.watch(countryProvider);
  return ref.watch(listingRepositoryProvider).search(country: country);
});

final listingProvider = FutureProvider.family<Listing, String>(
  (ref, id) => ref.watch(listingRepositoryProvider).get(id),
);
