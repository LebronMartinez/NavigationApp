import React from "react";

import { View, Text, TouchableOpacity, StyleSheet } from "react-native";


export default function BuildingScreen({ navigation }) {

	return (

<View style={styles.container}>

{/* Header */}

<Text style={styles.header}>Campus Navigation</Text>


{/* Buttons */}

<TouchableOpacity

style={styles.button}

onPress={() => navigation.navigate("Windemere Buildings")}

>

<Text style={styles.buttonText}>Windemere Buildings</Text>

</TouchableOpacity>


<TouchableOpacity

style={styles.button}

onPress={() => navigation.navigate("Mokoia Buildings")}

>

<Text style={styles.buttonText}>Mokoia Buildings</Text>

</TouchableOpacity>


{/* Go Back Button */}

<TouchableOpacity

style={styles.backButton}

onPress={() => navigation.goBack()}

>

<Text style={styles.backButtonText}>← Back to map</Text>

</TouchableOpacity>

</View>

);

}


const styles = StyleSheet.create({

container: {

flex: 1,

backgroundColor: "#f0f4f7",

alignItems: "center",

justifyContent: "center",

padding: 20,

},

header: {

fontSize: 26,

fontWeight: "bold",

color: "#000000ff",

marginBottom: 40,

},

button: {

backgroundColor: "#a6ce93",

paddingVertical: 15,

paddingHorizontal: 30,

borderRadius: 12,

marginVertical: 10,

width: "80%",

alignItems: "center",

shadowColor: "#000",

shadowOffset: { width: 0, height: 3 },

shadowOpacity: 0.2,

shadowRadius: 4,

elevation: 5,

},

buttonText: {

color: "#000000ff",

fontSize: 18,

fontWeight: "600",

},

backButton: {

marginTop: 30,

paddingVertical: 12,

paddingHorizontal: 20,

borderRadius: 10,

},

backButtonText: {

color: "#007A33",

fontSize: 16,

fontWeight: "450",

},

});