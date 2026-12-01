import 'package:flutter/material.dart';

/// Cobalt Market colours (shared with the web through packages/design-tokens).
class AppTheme {
  const AppTheme._();

  static const primary = Color(0xFF2453FF);
  static const primaryDark = Color(0xFF0B1B4D);
  static const accent = Color(0xFFFF7A1A);

  static ThemeData light() => ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: primary,
      primary: primary,
      secondary: accent,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: primaryDark,
      foregroundColor: Colors.white,
    ),
    cardTheme: const CardThemeData(elevation: 0, margin: EdgeInsets.zero),
  );
}
