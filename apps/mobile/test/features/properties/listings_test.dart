import 'package:basera/app/app.dart';
import 'package:basera/features/properties/domain/entities/listing.dart';
import 'package:basera/features/properties/domain/repositories/listing_repository.dart';
import 'package:basera/features/properties/presentation/providers/listing_providers.dart';
import 'package:basera/shared/utils/format.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

const plot = Listing(
  id: '1',
  country: 'pk',
  city: 'Lahore',
  areaName: 'DHA Phase 9 Prism',
  purpose: 'sale',
  propertyType: 'plot',
  title: '1 kanal plot, possession',
  priceAmount: 34800000,
  currency: 'PKR',
  sizeSqft: 4500,
  sizeSqm: 418.06,
  sizeMarla: 20,
  bedrooms: 0,
  bathrooms: 0,
);

class FakeRepository implements ListingRepository {
  @override
  Future<List<Listing>> search({
    required String country,
    String? purpose,
    String? type,
  }) async => country == 'pk' ? [plot] : [];

  @override
  Future<Listing> get(String id) async => plot;
}

void main() {
  group('format', () {
    test('PKR uses Crore and a kanal plot shows Kanal', () {
      expect(formatPrice(plot), 'PKR 3.48 Cr');
      expect(formatSize(plot), '1 Kanal');
    });
  });

  testWidgets('shows listings for the selected country', (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          listingRepositoryProvider.overrideWithValue(FakeRepository()),
        ],
        child: const BaseraApp(),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('1 kanal plot, possession'), findsOneWidget);
    expect(find.text('PKR 3.48 Cr'), findsOneWidget);

    await tester.tap(find.text('UAE'));
    await tester.pumpAndSettle();
    expect(find.text('No homes match yet.'), findsOneWidget);
  });
}
