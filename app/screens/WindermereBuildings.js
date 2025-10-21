import React, { useEffect, useState } from 'react';

import { View, Text, StyleSheet, FlatList, Button } from 'react-native';

import { supabase } from '../supabaseClient';


export default function WindermereBuildings({ navigation }) {

	const [buildings, setBuildings] = useState([]);

	const [loading, setLoading] = useState(true);


	useEffect(() => {
		fetchWindemere();
	}, []);


	async function fetchWindemere() {
		const { data, error } = await supabase
			.from('Windemere')
			.select('building_block, block_name, upper, lower');

		if (error) {
			console.error('Error fetching windemere:', error);
			setBuildings([]);
		} else {
			setBuildings(data || []);
		}

		setLoading(false);
	}

	const renderTableRow = ({ item }) => (
		<View style={styles.tableRow}>
			<Text style={[styles.cell, styles.blockName, styles.withDivider]}>{item.block_name}</Text>
			<Text style={[styles.cell, styles.withDivider]}>{item.upper}</Text>
			<Text style={styles.cell}>{item.lower}</Text>
		</View>
	);

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Windemere Buildings</Text>

			<View style={styles.table}>
				<View style={[styles.tableRow, styles.tableHeader]}>
					<Text style={[styles.cell, styles.headerCell, styles.withDivider]}>Block Name</Text>
					<Text style={[styles.cell, styles.headerCell, styles.withDivider]}>Upper</Text>
					<Text style={[styles.cell, styles.headerCell]}>Lower</Text>
				</View>

				{loading ? (
					<Text style={styles.loading}>Loading...</Text>
				) : buildings.length > 0 ? (
					<FlatList
						data={buildings}
						keyExtractor={(item, index) => index.toString()}
						renderItem={renderTableRow}
					/>
				) : (
					<Text style={styles.loading}>No buildings found.</Text>
				)}
			</View>

			<View style={styles.bottomButtonContainer}>
				<Button title="Back to Navigation" onPress={() => navigation.goBack()} />
			</View>
		</View>
	);

}
const styles = StyleSheet.create({

container: {

flex: 1,

backgroundColor: '#f0f4f7',

padding: 20,

justifyContent: 'space-between',

},

title: {

marginTop: 20,

fontSize: 28,

fontWeight: 'bold',

marginBottom: 16,

color: '#2d4233',

textAlign: 'center',},

table: {

flex: 1,

borderWidth: 1,

borderColor: '#ccc',

borderRadius: 12,

overflow: 'hidden',

backgroundColor: '#fff',

},

tableRow: {

flexDirection: 'row',

borderBottomWidth: 1,

borderColor: '#eee',

paddingVertical: 12,

paddingHorizontal: 0,

},

tableHeader: {

backgroundColor: '#a6ce93',

},

cell: {

flex: 1,

fontSize: 16,

color: '#2d4233',

textAlign: 'center',

paddingHorizontal: 6,

},

withDivider: {

borderRightWidth: 1,borderRightColor: '#ccc',

},

blockName: {

fontWeight: '600',

},

headerCell: {

fontWeight: 'bold',

fontSize: 18,

color: '#2d4233',

},

bottomButtonContainer: {

marginTop: 12,

},

loading: {

fontSize: 18,

color: '#2d4233',

textAlign: 'center',

marginTop: 20,

},

});