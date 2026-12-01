import 'package:go_router/go_router.dart';

import '../../features/properties/presentation/screens/listing_detail_screen.dart';
import '../../features/properties/presentation/screens/listings_screen.dart';

final appRouter = GoRouter(
  routes: [
    GoRoute(path: '/', builder: (_, _) => const ListingsScreen()),
    GoRoute(
      path: '/listings/:id',
      builder: (_, state) =>
          ListingDetailScreen(id: state.pathParameters['id']!),
    ),
  ],
);
