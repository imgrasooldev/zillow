import 'package:dio/dio.dart';

import '../config/app_config.dart';

/// Error from the API, read from its RFC 9457 Problem Details body.
class ApiException implements Exception {
  const ApiException(this.status, this.title, this.detail);

  final int status;
  final String title;
  final String detail;

  @override
  String toString() => 'ApiException($status): $detail';
}

/// One configured HTTP client for the whole app.
class ApiClient {
  ApiClient({Dio? dio})
    : _dio =
          dio ??
          Dio(
            BaseOptions(
              baseUrl: '${AppConfig.apiUrl}/api/v1',
              connectTimeout: AppConfig.connectTimeout,
              receiveTimeout: AppConfig.receiveTimeout,
              headers: {'Accept': 'application/json'},
            ),
          );

  final Dio _dio;

  Future<Map<String, dynamic>> getJson(
    String path, {
    Map<String, Object?>? query,
  }) async {
    try {
      final response = await _dio.get<Map<String, dynamic>>(
        path,
        queryParameters: {...?query}..removeWhere((_, v) => v == null),
      );
      return response.data ?? const {};
    } on DioException catch (e) {
      final body = e.response?.data;
      if (body is Map<String, dynamic>) {
        throw ApiException(
          (body['status'] as int?) ?? e.response?.statusCode ?? 0,
          (body['title'] as String?) ?? 'Request failed',
          (body['detail'] as String?) ?? 'Something went wrong.',
        );
      }
      throw const ApiException(
        0,
        'Network error',
        'The Basera API is not reachable.',
      );
    }
  }
}
