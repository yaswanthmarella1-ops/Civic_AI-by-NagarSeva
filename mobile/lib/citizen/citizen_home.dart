import 'package:flutter/material.dart';

import '../settings_screen.dart';
import '../widgets/common.dart';
import 'complaints_screen.dart';
import 'report_screen.dart';
import 'wallet_screen.dart';

export 'complaints_screen.dart' show CitizenComplaintRoute;

class CitizenHome extends StatefulWidget {
  const CitizenHome({super.key});
  @override
  State<CitizenHome> createState() => _CitizenHomeState();
}

class _CitizenHomeState extends State<CitizenHome> {
  int _tab = 0;
  final _complaintsKey = GlobalKey<ComplaintsScreenState>();
  final _walletKey = GlobalKey<WalletScreenState>();

  @override
  Widget build(BuildContext context) {
    final l = tr(context);
    return Scaffold(
      appBar: AppBar(
        title: Text([l.reportTitle, l.myComplaints, l.wallet][_tab]),
        actions: [
          IconButton(
            tooltip: l.settings,
            icon: const Icon(Icons.settings_outlined),
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const SettingsScreen())),
          ),
        ],
      ),
      body: IndexedStack(index: _tab, children: [
        ReportScreen(onShowComplaints: () {
          setState(() => _tab = 1);
          _complaintsKey.currentState?.reload();
        }),
        ComplaintsScreen(key: _complaintsKey),
        WalletScreen(key: _walletKey),
      ]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) {
          setState(() => _tab = i);
          if (i == 1) _complaintsKey.currentState?.reload();
          if (i == 2) _walletKey.currentState?.reload();
        },
        destinations: [
          NavigationDestination(icon: const Icon(Icons.add_a_photo_outlined), label: l.reportTitle),
          NavigationDestination(icon: const Icon(Icons.list_alt_outlined), label: l.myComplaints),
          NavigationDestination(icon: const Icon(Icons.account_balance_wallet_outlined), label: l.wallet),
        ],
      ),
    );
  }
}
