import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nagarseva/citizen/wallet_screen.dart';
import 'package:nagarseva/l10n/gen/app_localizations.dart';
import 'package:nagarseva/widgets/common.dart';

Widget _app(Widget child, {String lang = 'en'}) => MaterialApp(
      locale: Locale(lang),
      supportedLocales: AppLocalizations.supportedLocales,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      home: Scaffold(body: SingleChildScrollView(child: child)),
    );

const _rules = {
  'amount_inr': 500, 'repeat_days': 30, 'repeat_radius_m': 100.0, 'citizen_area_m': 200.0,
  'daily_limit': 3, 'monthly_limit': 10, 'require_camera': true,
};

Map<String, dynamic> _wallet() => {
      'balance_inr': 500, 'earned_inr': 1000, 'taken_back_inr': 500, 'waiting_for_check': 1,
      'currency': 'INR', 'demo': true, 'rewards': 2, 'rules': _rules,
      'transactions': [
        {'kind': 'REVERSAL', 'amount_inr': -500, 'balance_after': 500, 'complaint_id': 'GRV-2026-11-000002',
         'note': '₹500 taken back', 'created_at': '2026-11-29T10:00:00+00:00'},
        {'kind': 'REWARD', 'amount_inr': 500, 'balance_after': 1000, 'complaint_id': 'GRV-2026-11-000002',
         'note': '₹500 for being first', 'created_at': '2026-11-29T09:00:00+00:00'},
        {'kind': 'REWARD', 'amount_inr': 500, 'balance_after': 500, 'complaint_id': 'GRV-2026-11-000001',
         'note': '₹500 for being first', 'created_at': '2026-11-29T08:00:00+00:00'},
      ],
    };

void main() {
  test('money uses rupees and Indian digit grouping', () {
    expect(money(0), '₹0');
    expect(money(500), '₹500');
    expect(money(1500), '₹1,500');
    expect(money(150000), '₹1,50,000');
    expect(money(12345678), '₹1,23,45,678');
    expect(money(-500), '−₹500');
  });

  testWidgets('wallet shows balance, totals, rules and history', (tester) async {
    await tester.pumpWidget(_app(WalletView(data: _wallet())));
    await tester.pumpAndSettle();
    expect(find.byKey(const Key('walletBalance')), findsOneWidget);
    expect(tester.widget<Text>(find.byKey(const Key('walletBalance'))).data, '₹500');
    expect(find.text('₹1,000'), findsOneWidget); // earned
    expect(find.text('HOW TO EARN ₹500'), findsOneWidget); // section titles are shown in capitals
    expect(find.textContaining('within 30 days'), findsOneWidget);
    expect(find.textContaining('(200 m) every 30 days, 3 a day and 10 a month'), findsOneWidget);
    expect(find.textContaining('with the camera'), findsOneWidget);
    expect(find.text('+₹500'), findsNWidgets(2));
    expect(find.text('−₹500'), findsOneWidget);
    expect(find.textContaining('Taken back · GRV-2026-11-000002'), findsOneWidget);
  });

  testWidgets('empty wallet and the camera rule switched off', (tester) async {
    final w = _wallet()
      ..['transactions'] = []
      ..['balance_inr'] = 0
      ..['rules'] = {..._rules, 'require_camera': false};
    await tester.pumpWidget(_app(WalletView(data: w)));
    await tester.pumpAndSettle();
    expect(find.text('No rewards yet. Report a problem to start.'), findsOneWidget);
    expect(find.textContaining('with the camera'), findsNothing);
  });

  testWidgets('wallet in Telugu', (tester) async {
    await tester.pumpWidget(_app(WalletView(data: _wallet()), lang: 'te'));
    await tester.pumpAndSettle();
    expect(find.text('బ్యాలెన్స్'), findsOneWidget);
    expect(find.text('₹500 ఎలా సంపాదించాలి'), findsOneWidget);
  });

  testWidgets('reward pill for every state', (tester) async {
    Future<void> pill(String status, String text) async {
      await tester.pumpWidget(_app(RewardPill({'status': status, 'amount_inr': 500})));
      await tester.pumpAndSettle();
      expect(find.text(text), findsOneWidget, reason: status);
    }
    await pill('CREDITED', '₹500 earned');
    await pill('PENDING', "Reward: waiting for the department's check");
    await pill('NOT_ELIGIBLE', 'No reward');
    await pill('WITHHELD', 'No reward');
    await pill('REVERSED', 'Reward taken back');
    await tester.pumpWidget(_app(const RewardPill(null)));
    expect(find.byType(Text), findsNothing);
  });
}
