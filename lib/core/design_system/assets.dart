import 'package:material_ui/material_ui.dart';

/// Paths for the original Mechi artwork and approved shared image assets.
abstract final class MechiAssets {
  static const logo = 'assets/branding/mechi-logo-original.png';
  static const welcomeVehicle =
      'assets/vehicles/toyota-corolla-2018-silver.png';
  static const welcomeMark = 'assets/branding/mechi-welcome-mark.png';
  static const symbol = 'assets/branding/mechi-app-symbol-transparent.png';
  static const frontCar = 'assets/icons/car-front.svg';
  static const trackingCar = 'assets/vehicles/map-car.png';
}

abstract final class MechiIcons {
  static const phone = Icons.phone_outlined;
  static const mail = Icons.mail_outline_rounded;
  static const lock = Icons.lock_outline_rounded;
  static const showPassword = Icons.visibility_outlined;
  static const hidePassword = Icons.visibility_off_outlined;
  static const filledStar = Icons.star_rounded;
  static const outlinedStar = Icons.star_border_rounded;
}
