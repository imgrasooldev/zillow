import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../../shared/utils/format.dart';
import '../../domain/entities/listing.dart';

class ListingCard extends StatelessWidget {
  const ListingCard({super.key, required this.listing});

  final Listing listing;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final specs = [
      if (!listing.isPlot) '${listing.bedrooms} beds',
      if (!listing.isPlot) '${listing.bathrooms} baths',
      formatSize(listing),
    ].join('  ·  ');
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push('/listings/${listing.id}'),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                formatPrice(listing),
                style: theme.textTheme.titleLarge?.copyWith(
                  color: theme.colorScheme.primary,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                listing.title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
              Text(
                '${listing.areaName}, ${listing.city}',
                style: theme.textTheme.bodySmall,
              ),
              const SizedBox(height: 6),
              Text(specs, style: theme.textTheme.bodyMedium),
            ],
          ),
        ),
      ),
    );
  }
}
