import 'package:flutter/material.dart';

import '../main.dart';
import '../theme.dart';
import '../widgets/common.dart';

/// "Wallet": demo reward money for being the first to report a genuine problem (GET /api/wallet).
class WalletScreen extends StatefulWidget {
  const WalletScreen({super.key});
  @override
  State<WalletScreen> createState() => WalletScreenState();
}

class WalletScreenState extends State<WalletScreen> {
  Map<String, dynamic>? _data;
  String? _error;

  @override
  void initState() {
    super.initState();
    reload();
  }

  Future<void> reload() async {
    try {
      final r = await NagarSevaApp.services(context).api.get('/api/wallet');
      if (mounted) setState(() { _data = Map<String, dynamic>.from(r); _error = null; });
    } catch (e) {
      if (mounted) setState(() => _error = errorText(context, e));
    }
  }

  @override
  Widget build(BuildContext context) => RefreshIndicator(
        onRefresh: reload,
        child: ListView(padding: const EdgeInsets.all(16), children: [
          if (_error != null) Note(_error!, color: NS.red, icon: Icons.cloud_off),
          if (_data == null && _error == null)
            const Padding(padding: EdgeInsets.all(40), child: Center(child: CircularProgressIndicator())),
          if (_data != null) WalletView(data: _data!),
        ]),
      );
}

/// The wallet itself, drawn from the /api/wallet answer (kept separate so it can be tested without a server).
class WalletView extends StatelessWidget {
  const WalletView({super.key, required this.data});
  final Map<String, dynamic> data;

  @override
  Widget build(BuildContext context) {
    final l = tr(context);
    final rules = Map<String, dynamic>.from(data['rules'] as Map);
    final amount = money(rules['amount_inr'] as int);
    final txs = data['transactions'] as List;
    String n(Object? v) => v is double && v == v.roundToDouble() ? v.toInt().toString() : '$v';
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Card(
        color: NS.forest,
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(l.walletBalance, style: const TextStyle(color: Colors.white70)),
            Text(money(data['balance_inr'] as int), key: const Key('walletBalance'),
                style: const TextStyle(color: Colors.white, fontSize: 40, fontWeight: FontWeight.w700)),
            const SizedBox(height: 10),
            Wrap(spacing: 18, runSpacing: 8, children: [
              _stat(l.walletEarned, money(data['earned_inr'] as int)),
              _stat(l.walletTakenBack, money(data['taken_back_inr'] as int)),
              _stat(l.walletWaiting, '${data['waiting_for_check']}'),
            ]),
            const SizedBox(height: 10),
            Text(l.walletDemo, style: const TextStyle(color: Colors.white60, fontSize: 12.5)),
          ]),
        ),
      ),
      SectionTitle(l.walletHowTitle(amount)),
      for (final (i, t) in [
        l.walletRule1,
        if (rules['require_camera'] == true) l.walletRule2,
        l.walletRule3(n(rules['repeat_days'])),
        l.walletRule4(n(rules['citizen_area_m']), n(rules['repeat_days']), n(rules['daily_limit']), n(rules['monthly_limit'])),
        l.walletRule5,
      ].indexed)
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('${i + 1}. ', style: const TextStyle(fontWeight: FontWeight.w700, color: NS.forest)),
            Expanded(child: Text(t)),
          ]),
        ),
      SectionTitle(l.walletHistory),
      if (txs.isEmpty) Padding(padding: const EdgeInsets.all(12), child: Text(l.walletNone, style: const TextStyle(color: NS.muted))),
      for (final t in txs)
        Card(
          child: ListTile(
            title: Text('${t['kind'] == 'REWARD' ? l.walletReward : l.walletReversal}'
                '${t['complaint_id'] != null ? ' · ${t['complaint_id']}' : ''}',
                style: const TextStyle(fontWeight: FontWeight.w700)),
            subtitle: Text('${formatDate(context, t['created_at'])} · ${l.walletBalanceAfter(money(t['balance_after'] as int))}\n${t['note']}',
                style: const TextStyle(fontSize: 12.5)),
            isThreeLine: true,
            trailing: Text('${(t['amount_inr'] as int) > 0 ? '+' : ''}${money(t['amount_inr'] as int)}',
                style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16,
                    color: (t['amount_inr'] as int) > 0 ? NS.sage : NS.red)),
          ),
        ),
    ]);
  }

  Widget _stat(String label, String value) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(label, style: const TextStyle(color: Colors.white60, fontSize: 12)),
        Text(value, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 17)),
      ]);
}
