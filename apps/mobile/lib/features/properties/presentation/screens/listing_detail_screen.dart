import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../shared/utils/format.dart';
import '../providers/listing_providers.dart';

class ListingDetailScreen extends ConsumerWidget {
  const ListingDetailScreen({super.key, required this.id});

  final String id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(),
      body: ref
          .watch(listingProvider(id))
          .when(
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (e, _) => Center(child: Text('$e')),
            data: (l) => ListView(
              padding: const EdgeInsets.all(20),
              children: [
                Text(
                  '${l.areaName}, ${l.city}',
                  style: theme.textTheme.bodyMedium,
                ),
                Text(l.title, style: theme.textTheme.headlineSmall),
                const SizedBox(height: 8),
                Text(
                  formatPrice(l),
                  style: theme.textTheme.headlineMedium?.copyWith(
                    color: theme.colorScheme.primary,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  [
                    if (!l.isPlot) '${l.bedrooms} beds · ${l.bathrooms} baths',
                    formatSize(l),
                  ].join(' · '),
                ),
              ],
            ),
          ),
    );
  }
}
