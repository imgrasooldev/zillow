import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../providers/listing_providers.dart';
import '../widgets/listing_card.dart';

const countries = {
  'ae': 'UAE',
  'sa': 'Saudi Arabia',
  'pk': 'Pakistan',
  'us': 'USA',
};

class ListingsScreen extends ConsumerWidget {
  const ListingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final country = ref.watch(countryProvider);
    final listings = ref.watch(listingsProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('basera')),
      body: Column(
        children: [
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
            child: Row(
              children: [
                for (final entry in countries.entries)
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(entry.value),
                      selected: entry.key == country,
                      onSelected: (_) =>
                          ref.read(countryProvider.notifier).select(entry.key),
                    ),
                  ),
              ],
            ),
          ),
          Expanded(
            child: listings.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (error, _) => _Message(
                text: '$error',
                onRetry: () => ref.invalidate(listingsProvider),
              ),
              data: (items) => items.isEmpty
                  ? const _Message(text: 'No homes match yet.')
                  : RefreshIndicator(
                      onRefresh: () => ref.refresh(listingsProvider.future),
                      child: ListView.separated(
                        padding: const EdgeInsets.all(12),
                        itemCount: items.length,
                        separatorBuilder: (_, _) => const SizedBox(height: 10),
                        itemBuilder: (_, i) => ListingCard(listing: items[i]),
                      ),
                    ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Message extends StatelessWidget {
  const _Message({required this.text, this.onRetry});

  final String text;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(text, textAlign: TextAlign.center),
            if (onRetry != null)
              TextButton(onPressed: onRetry, child: const Text('Try again')),
          ],
        ),
      ),
    );
  }
}
