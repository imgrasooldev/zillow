/// Build-time configuration. Pass values with `--dart-define`, e.g.
/// `flutter run --dart-define=API_URL=https://api.basera.example`.
class AppConfig {
  const AppConfig._();

  /// 10.0.2.2 is the host machine from the Android emulator.
  static const apiUrl = String.fromEnvironment(
    'API_URL',
    defaultValue: 'http://10.0.2.2:8000',
  );
  static const connectTimeout = Duration(seconds: 8);
  static const receiveTimeout = Duration(seconds: 12);
}
